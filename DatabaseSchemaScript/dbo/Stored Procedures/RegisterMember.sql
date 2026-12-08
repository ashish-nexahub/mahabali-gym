-- ---------------------------------------------------------------------
-- 3. CQRS COMMAND STORED PROCEDURES (WRITE SIDE)
-- ---------------------------------------------------------------------

CREATE PROCEDURE dbo.RegisterMember
    @Name NVARCHAR(120),
    @Phone NVARCHAR(40),
    @Email NVARCHAR(120),
    @PasswordHash NVARCHAR(128),
    @PlanId NVARCHAR(50),
    @CoachId NVARCHAR(40) = NULL,
    @Goal NVARCHAR(200) = 'Strength & Conditioning',
    @WeightKg FLOAT = NULL,
    @HeightCm FLOAT = NULL,
    @Actor NVARCHAR(100) = 'SELF-REGISTRATION'
AS
BEGIN
    SET NOCOUNT ON;
    -- Find highest existing MEM-XXXX ID across Users and Members so old IDs are never erased or overwritten
    DECLARE @MaxUserNum INT = ISNULL((
        SELECT MAX(TRY_CAST(SUBSTRING(UserId, 5, 20) AS INT))
        FROM dbo.Users
        WHERE UserId LIKE 'MEM-%'
    ), 1000);
    DECLARE @MaxMemberNum INT = ISNULL((
        SELECT MAX(TRY_CAST(SUBSTRING(Id, 5, 20) AS INT))
        FROM dbo.Members
        WHERE Id LIKE 'MEM-%'
    ), 1000);
    DECLARE @NextNum INT = (CASE WHEN @MaxUserNum > @MaxMemberNum THEN @MaxUserNum ELSE @MaxMemberNum END) + 1;
    IF @NextNum < 1001 SET @NextNum = 1001;
    DECLARE @MemberId NVARCHAR(40) = CONCAT('MEM-', @NextNum);
    WHILE EXISTS (SELECT 1 FROM dbo.Members WHERE Id = @MemberId) OR EXISTS (SELECT 1 FROM dbo.Users WHERE UserId = @MemberId)
    BEGIN
        SET @NextNum = @NextNum + 1;
        SET @MemberId = CONCAT('MEM-', @NextNum);
    END

    DECLARE @PlanName NVARCHAR(120);
    DECLARE @DurationDays INT;
    SELECT @PlanName = Name, @DurationDays = DurationDays FROM dbo.Plans WHERE Id = @PlanId;
    IF @PlanName IS NULL
    BEGIN
        SELECT TOP 1 @PlanId = Id, @PlanName = Name, @DurationDays = DurationDays FROM dbo.Plans ORDER BY Price ASC;
    END

    -- Coach is assigned by Admin after admission unless explicitly passed by Admin
    DECLARE @ResolvedCoachId NVARCHAR(40) = 'UNASSIGNED';
    DECLARE @ResolvedCoachName NVARCHAR(120) = 'Assigned by Admin after Admission';
    IF @CoachId IS NOT NULL AND @CoachId <> 'UNASSIGNED'
    BEGIN
        DECLARE @FoundCoach NVARCHAR(120);
        SELECT @FoundCoach = Name FROM dbo.Staff WHERE Id = @CoachId AND Role = 'coach';
        IF @FoundCoach IS NOT NULL
        BEGIN
            SET @ResolvedCoachId = @CoachId;
            SET @ResolvedCoachName = @FoundCoach;
        END
    END

    DECLARE @JoinDate NVARCHAR(20) = CONVERT(NVARCHAR(10), SYSUTCDATETIME(), 23);
    DECLARE @ExpiryDate NVARCHAR(20) = CONVERT(NVARCHAR(10), DATEADD(DAY, @DurationDays, SYSUTCDATETIME()), 23);
    DECLARE @QrToken NVARCHAR(60) = CONCAT('MBL-QR-', @NextNum, '-', LEFT(REPLACE(NEWID(), '-', ''), 4));
    DECLARE @StarterWorkoutJson NVARCHAR(MAX) = '[' +
        '{"day":"Week 1 â€¢ Day 1","focus":"Gym Orientation & Mobility","exercises":"10 min Treadmill Warm-up, Dynamic Stretching, Machine Seat Calibration, Light Goblet Squat 2x12","completed":false},' +
        '{"day":"Week 1 â€¢ Day 2","focus":"Upper Body Machine Basics","exercises":"Chest Press Machine 2x12 (light), Lat Pulldown 2x12, Seated Row 2x12, 15 min Brisk Walk","completed":false},' +
        '{"day":"Week 1 â€¢ Day 3","focus":"Lower Body & Core Intro","exercises":"Leg Press 2x12 (light), Hamstring Curl 2x12, Plank 2x30s, Foam Rolling","completed":false},' +
        '{"day":"After Week 1","focus":"Coach Assignment Notice","exercises":"Admin will assign your personal Coach and custom workout split after completing Week 1.","completed":false}' +
    ']';
    DECLARE @StarterDietJson NVARCHAR(MAX) = '{"calories":2200,"proteinG":130,"carbsG":245,"fatsG":65,"notes":"Week 1 Starter Guide: Drink 3.5L water daily, sleep 7-8 hrs, eat whole foods & protein with each meal."}';

    INSERT INTO dbo.Users (UserId, PasswordHash, Role, FullName, Email, Phone, CreatedBy)
    VALUES (@MemberId, @PasswordHash, 'member', @Name, @Email, @Phone, ISNULL(@Actor, 'SELF-REGISTRATION'));

    INSERT INTO dbo.Members (
        Id, Name, Phone, Email, PlanId, PlanName, Status, JoinDate, ExpiryDate,
        CoachId, CoachName, CheckedIn, StreakDays, TotalCheckins, Goal,
        WeightKg, HeightCm, BodyFatPct, QrToken, WorkoutPlanJson, DietPlanJson, PrsJson,
        OnboardingComplete, CreatedBy
    )
    VALUES (
        @MemberId, @Name, @Phone, @Email, @PlanId, @PlanName, 'Active', @JoinDate, @ExpiryDate,
        @ResolvedCoachId, @ResolvedCoachName, 0, 1, 0, ISNULL(@Goal, 'Strength & Conditioning'),
        @WeightKg, @HeightCm, NULL, @QrToken, @StarterWorkoutJson, @StarterDietJson, '[]',
        0, ISNULL(@Actor, 'SELF-REGISTRATION')
    );

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT('New Member Admitted: ', @Name),
        CONCAT('ID ', @MemberId, ' joined ', @PlanName, '. Assign a Coach after Week 1 onboarding.'),
        'success', 'admin', 0
    );

    SELECT * FROM dbo.Members WHERE Id = @MemberId;
END

