CREATE PROCEDURE [dbo].[GetMembersPaged]
(
    @SearchTerm NVARCHAR(100) = NULL,
    @PageNumber INT           = 1,
    @PageSize   INT           = 25,
    @OrderBy    NVARCHAR(50)  = 'JoinDate DESC'
)
AS
BEGIN
    SET NOCOUNT ON;

    IF @PageNumber < 1 SET @PageNumber = 1;
    IF @PageSize < 1   SET @PageSize = 10;
    IF @PageSize > 100 SET @PageSize = 100;

    DECLARE @Offset INT = (@PageNumber - 1) * @PageSize;

    IF @OrderBy NOT IN (
        'Id ASC', 'Id DESC',
        'Name ASC', 'Name DESC',
        'JoinDate ASC', 'JoinDate DESC'
    )
        SET @OrderBy = 'JoinDate DESC';

    SELECT m.*
    FROM dbo.Members m
    WHERE ISNULL(m.IsDeleted, 0) = 0
      AND (
            @SearchTerm IS NULL
            OR m.Id LIKE '%' + @SearchTerm + '%'
            OR m.Name LIKE '%' + @SearchTerm + '%'
            OR m.Phone LIKE '%' + @SearchTerm + '%'
            OR m.Email LIKE '%' + @SearchTerm + '%'
          )
    ORDER BY
        CASE WHEN @OrderBy = 'Id ASC' THEN m.Id END ASC,
        CASE WHEN @OrderBy = 'Id DESC' THEN m.Id END DESC,
        CASE WHEN @OrderBy = 'Name ASC' THEN m.Name END ASC,
        CASE WHEN @OrderBy = 'Name DESC' THEN m.Name END DESC,
        CASE WHEN @OrderBy = 'JoinDate ASC' THEN m.JoinDate END ASC,
        m.JoinDate DESC
    OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;

    SELECT COUNT(1) AS TotalCount
    FROM dbo.Members m
    WHERE ISNULL(m.IsDeleted, 0) = 0
      AND (
            @SearchTerm IS NULL
            OR m.Id LIKE '%' + @SearchTerm + '%'
            OR m.Name LIKE '%' + @SearchTerm + '%'
            OR m.Phone LIKE '%' + @SearchTerm + '%'
            OR m.Email LIKE '%' + @SearchTerm + '%'
          );
END

