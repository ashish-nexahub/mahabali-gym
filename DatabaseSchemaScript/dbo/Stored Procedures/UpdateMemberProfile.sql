CREATE PROCEDURE dbo.UpdateMemberProfile
    @MemberId NVARCHAR(40),
    @Status NVARCHAR(30) = NULL,
    @CoachId NVARCHAR(40) = NULL,
    @CoachName NVARCHAR(120) = NULL,
    @WorkoutPlanJson NVARCHAR(MAX) = NULL,
    @DietPlanJson NVARCHAR(MAX) = NULL,
    @PrsJson NVARCHAR(MAX) = NULL,
    @NotifyTitle NVARCHAR(200) = NULL,
    @NotifyMessage NVARCHAR(500) = NULL,
    @Actor NVARCHAR(100) = 'ADMIN-01'
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Members
    SET Status = ISNULL(@Status, Status),
        CoachId = ISNULL(@CoachId, CoachId),
        CoachName = ISNULL(@CoachName, CoachName),
        WorkoutPlanJson = ISNULL(@WorkoutPlanJson, WorkoutPlanJson),
        DietPlanJson = ISNULL(@DietPlanJson, DietPlanJson),
        PrsJson = ISNULL(@PrsJson, PrsJson),
        ModifiedBy = ISNULL(@Actor, 'ADMIN-01'),
        ModifiedDate = SYSUTCDATETIME()
    WHERE Id = @MemberId;

    IF @NotifyTitle IS NOT NULL
    BEGIN
        INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, TargetUserId, IsRead)
        VALUES (CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)), @NotifyTitle, @NotifyMessage, 'info', 'member', @MemberId, 0);
    END

    IF @CoachId IS NOT NULL AND @CoachId <> 'UNASSIGNED'
    BEGIN
        INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, TargetUserId, IsRead)
        VALUES (
            CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
            CONCAT('Coach Assigned: ', ISNULL(@CoachName, @CoachId)),
            'Your Admin has assigned your personal Coach at Mahabali Gym.',
            'success', 'member', @MemberId, 0
        );
    END

    SELECT * FROM dbo.Members WHERE Id = @MemberId;
END

