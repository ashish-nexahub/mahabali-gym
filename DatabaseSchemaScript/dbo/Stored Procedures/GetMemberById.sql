CREATE PROCEDURE [dbo].[GetMemberById]
    @MemberId NVARCHAR(40)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 1 *
    FROM dbo.Members
    WHERE Id = @MemberId
      AND ISNULL(IsDeleted, 0) = 0;
END

