-- ---------------------------------------------------------------------
-- 2. CQRS QUERY STORED PROCEDURES (READ SIDE)
-- ---------------------------------------------------------------------

CREATE PROCEDURE dbo.ResetUserPassword
    @UserId NVARCHAR(40),
    @PhoneOrEmail NVARCHAR(120),
    @NewPasswordHash NVARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @CleanId NVARCHAR(40) = LTRIM(RTRIM(ISNULL(@UserId, '')));
    DECLARE @CleanIdDigits NVARCHAR(40) = REPLACE(REPLACE(REPLACE(@CleanId, ' ', ''), '-', ''), '+', '');
    DECLARE @IdLast10 NVARCHAR(20) = CASE WHEN LEN(@CleanIdDigits) >= 10 THEN RIGHT(@CleanIdDigits, 10) ELSE '' END;

    DECLARE @CleanContact NVARCHAR(120) = LTRIM(RTRIM(ISNULL(@PhoneOrEmail, '')));
    DECLARE @ContactDigits NVARCHAR(40) = REPLACE(REPLACE(REPLACE(@CleanContact, ' ', ''), '-', ''), '+', '');
    DECLARE @ContactLast10 NVARCHAR(20) = CASE WHEN LEN(@ContactDigits) >= 10 THEN RIGHT(@ContactDigits, 10) ELSE '' END;

    DECLARE @MatchedUserId NVARCHAR(40);

    SELECT TOP 1 @MatchedUserId = UserId
    FROM dbo.Users
    WHERE IsActive = 1
      AND (
          UPPER(UserId) = UPPER(@CleanId)
          OR (
              @IdLast10 <> ''
              AND RIGHT(REPLACE(REPLACE(REPLACE(ISNULL(Phone, ''), ' ', ''), '-', ''), '+', ''), 10) = @IdLast10
          )
      )
      AND (
          LOWER(LTRIM(RTRIM(ISNULL(Email, '')))) = LOWER(@CleanContact)
          OR (
              @ContactLast10 <> ''
              AND RIGHT(REPLACE(REPLACE(REPLACE(ISNULL(Phone, ''), ' ', ''), '-', ''), '+', ''), 10) = @ContactLast10
          )
      );

    IF @MatchedUserId IS NOT NULL
    BEGIN
        UPDATE dbo.Users
        SET PasswordHash = @NewPasswordHash
        WHERE UserId = @MatchedUserId;

        SELECT UserId, Role, FullName FROM dbo.Users WHERE UserId = @MatchedUserId;
    END
END

