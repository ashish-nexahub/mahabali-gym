CREATE PROCEDURE dbo.PunchStaffLocation
    @StaffId NVARCHAR(40),
    @Latitude FLOAT,
    @Longitude FLOAT,
    @LocationLabel NVARCHAR(200),
    @PunchDate NVARCHAR(20),
    @PunchTime NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Name NVARCHAR(120);
    DECLARE @Role NVARCHAR(20);
    DECLARE @OnDuty BIT;
    DECLARE @OpenLocationAllowed BIT;

    SELECT
        @Name = Name,
        @Role = Role,
        @OnDuty = OnDuty,
        @OpenLocationAllowed = ISNULL(OpenLocationAllowed, 0)
    FROM dbo.Staff WHERE Id = @StaffId;
    IF @Name IS NULL RETURN;

    DECLARE @GymLat FLOAT, @GymLng FLOAT, @RadiusMeters INT;
    SELECT TOP 1
        @GymLat = Lat,
        @GymLng = Lng,
        @RadiusMeters = ISNULL(GeofenceRadiusMeters, 10)
    FROM dbo.GymInfo;

    DECLARE @NextDuty BIT = CASE WHEN @OnDuty = 1 THEN 0 ELSE 1 END;
    DECLARE @Action NVARCHAR(20) = CASE WHEN @NextDuty = 1 THEN 'Punch-In' ELSE 'Punch-Out' END;

    -- Validate GPS coordinates and compute exact Haversine distance in meters
    DECLARE @HasValidCoords BIT = CASE
        WHEN @Latitude IS NOT NULL AND @Longitude IS NOT NULL AND NOT (@Latitude = 0 AND @Longitude = 0)
        THEN 1 ELSE 0
    END;

    DECLARE @DistanceMeters INT = 0;
    IF @HasValidCoords = 1 AND @GymLat IS NOT NULL AND @GymLng IS NOT NULL
    BEGIN
        DECLARE @Lat1 FLOAT = RADIANS(@Latitude);
        DECLARE @Lat2 FLOAT = RADIANS(@GymLat);
        DECLARE @DLat FLOAT = RADIANS(@GymLat - @Latitude);
        DECLARE @DLon FLOAT = RADIANS(@GymLng - @Longitude);
        DECLARE @A FLOAT = SIN(@DLat / 2.0) * SIN(@DLat / 2.0)
                         + COS(@Lat1) * COS(@Lat2) * SIN(@DLon / 2.0) * SIN(@DLon / 2.0);
        IF @A > 1.0 SET @A = 1.0;
        DECLARE @C FLOAT = 2.0 * ASIN(SQRT(@A));
        SET @DistanceMeters = CAST(ROUND(6371000.0 * @C, 0) AS INT);
    END

    IF @OpenLocationAllowed = 0
    BEGIN
        IF @HasValidCoords = 0
        BEGIN
            DECLARE @MissingErr NVARCHAR(300) = CONCAT(
                'Geofence blocked ', @Action,
                ': Live GPS location is required. Enable Location access or ask Admin for Open Location Authority.'
            );
            RAISERROR(@MissingErr, 16, 1);
            RETURN;
        END

        IF @DistanceMeters > @RadiusMeters
        BEGIN
            DECLARE @FenceErr NVARCHAR(350) = CONCAT(
                'Geofence blocked ', @Action, ': You are ', @DistanceMeters,
                'm away from Mahabali Arena (Admin limit: ', @RadiusMeters,
                'm). Move inside the ', @RadiusMeters,
                'm radius or request Open Location Authority from Admin.'
            );
            RAISERROR(@FenceErr, 16, 1);
            RETURN;
        END
    END

    DECLARE @EffectiveLabel NVARCHAR(200) = CASE
        WHEN @OpenLocationAllowed = 1 AND @HasValidCoords = 1
            THEN CONCAT('Open Location Authorized (', @DistanceMeters, 'm from gym)')
        WHEN @OpenLocationAllowed = 1
            THEN 'Open Location Authorized (Remote Terminal)'
        ELSE CONCAT('Mahabali Arena (Geofence Verified â€¢ ', @DistanceMeters, 'm / ', @RadiusMeters, 'm limit)')
    END;

    DECLARE @PunchId NVARCHAR(40) = CONCAT('PCH-', RIGHT(REPLACE(NEWID(), '-', ''), 6));

    UPDATE dbo.Staff SET OnDuty = @NextDuty WHERE Id = @StaffId;

    INSERT INTO dbo.StaffPunchLogs (
        Id, StaffId, StaffName, Role, Action, PunchDate, PunchTime, Latitude, Longitude, LocationLabel
    )
    VALUES (
        @PunchId, @StaffId, @Name, @Role, @Action, @PunchDate, @PunchTime,
        ISNULL(@Latitude, @GymLat), ISNULL(@Longitude, @GymLng), @EffectiveLabel
    );

    -- Sync today's calendar row
    IF EXISTS (SELECT 1 FROM dbo.StaffAttendanceCalendar WHERE StaffId = @StaffId AND WorkDate = @PunchDate)
    BEGIN
        UPDATE dbo.StaffAttendanceCalendar
        SET DayStatus = 'Present',
            PunchInTime = CASE WHEN @Action = 'Punch-In' AND PunchInTime IS NULL THEN @PunchTime ELSE PunchInTime END,
            PunchOutTime = CASE WHEN @Action = 'Punch-Out' THEN @PunchTime ELSE PunchOutTime END,
            HoursWorked = CASE WHEN @Action = 'Punch-Out' THEN 8.0 ELSE CASE WHEN HoursWorked = 0 THEN 4.5 ELSE HoursWorked END END
        WHERE StaffId = @StaffId AND WorkDate = @PunchDate;
    END
    ELSE
    BEGIN
        INSERT INTO dbo.StaffAttendanceCalendar (
            Id, StaffId, StaffName, Role, WorkDate, DayStatus, PunchInTime, PunchOutTime, HoursWorked, RequestType, RequestStatus
        )
        VALUES (
            CONCAT('CAL-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
            @StaffId, @Name, @Role, @PunchDate, 'Present',
            CASE WHEN @Action = 'Punch-In' THEN @PunchTime ELSE NULL END,
            CASE WHEN @Action = 'Punch-Out' THEN @PunchTime ELSE NULL END,
            CASE WHEN @Action = 'Punch-In' THEN 4.5 ELSE 8.0 END,
            'None', 'Approved'
        );
    END

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT(CASE WHEN @Role = 'coach' THEN 'Coach ' ELSE 'Housekeeping ' END, @Action, ': ', @Name),
        CONCAT(@Action, ' at ', @PunchTime, ' â€¢ ', @EffectiveLabel),
        'info', 'admin', 0
    );

    SELECT * FROM dbo.StaffPunchLogs WHERE Id = @PunchId;
END

