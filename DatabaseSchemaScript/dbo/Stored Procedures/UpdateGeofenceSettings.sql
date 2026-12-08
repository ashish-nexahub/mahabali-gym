CREATE PROCEDURE dbo.UpdateGeofenceSettings
    @Lat FLOAT,
    @Lng FLOAT,
    @GeofenceRadiusMeters INT,
    @Actor NVARCHAR(100) = 'ADMIN-01'
AS
BEGIN
    SET NOCOUNT ON;
    IF @GeofenceRadiusMeters NOT IN (5, 10, 15, 20)
    BEGIN
        RAISERROR('Geofence radius must be 5, 10, 15, or 20 meters.', 16, 1);
        RETURN;
    END

    UPDATE dbo.GymInfo
    SET Lat = @Lat,
        Lng = @Lng,
        GeofenceRadiusMeters = @GeofenceRadiusMeters,
        ModifiedBy = ISNULL(@Actor, 'ADMIN-01'),
        ModifiedDate = SYSUTCDATETIME()
    WHERE Id = 1;

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead, CreatedBy)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT('Gym Geofence Updated (', @GeofenceRadiusMeters, 'm)'),
        CONCAT('Center set to [', STR(@Lat, 10, 5), ', ', STR(@Lng, 10, 5), '] with ', @GeofenceRadiusMeters, 'm staff punch radius.'),
        'info', 'admin', 0, ISNULL(@Actor, 'ADMIN-01')
    );

    SELECT TOP 1 * FROM dbo.GymInfo WHERE Id = 1;
END

