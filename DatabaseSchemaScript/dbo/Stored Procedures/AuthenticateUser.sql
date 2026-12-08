CREATE PROCEDURE dbo.AuthenticateUser
    @UserId NVARCHAR(40),
    @PasswordHash NVARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @CleanInput NVARCHAR(40) = LTRIM(RTRIM(ISNULL(@UserId, '')));
    DECLARE @Digits NVARCHAR(40) = REPLACE(REPLACE(REPLACE(@CleanInput, ' ', ''), '-', ''), '+', '');
    DECLARE @Last10 NVARCHAR(20) = CASE WHEN LEN(@Digits) >= 10 THEN RIGHT(@Digits, 10) ELSE '' END;

    SELECT TOP 1 UserId, Role, FullName, Email, Phone
    FROM dbo.Users
    WHERE PasswordHash = @PasswordHash
      AND IsActive = 1
      AND (
          UPPER(UserId) = UPPER(@CleanInput)
          OR (
              @Last10 <> ''
              AND RIGHT(REPLACE(REPLACE(REPLACE(ISNULL(Phone, ''), ' ', ''), '-', ''), '+', ''), 10) = @Last10
          )
      );
END

