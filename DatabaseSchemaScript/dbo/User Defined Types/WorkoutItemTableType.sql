CREATE TYPE [dbo].[WorkoutItemTableType] AS TABLE
(
    [Day]       NVARCHAR(50)  NOT NULL,
    [Focus]     NVARCHAR(160) NOT NULL,
    [Exercises] NVARCHAR(500) NOT NULL,
    [Completed] BIT           NOT NULL DEFAULT ((0))
);

