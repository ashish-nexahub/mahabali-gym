-- 1. Helper Stored Procedures (No usp_ prefix, per company standard)
CREATE PROCEDURE [dbo].[GetUsernameById]
    @UserId NVARCHAR(40)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 1 FullName
    FROM dbo.Users
    WHERE UserId = @UserId;
END

