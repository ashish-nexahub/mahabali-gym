CREATE PROCEDURE dbo.ToggleGateway
    @GatewayId NVARCHAR(40),
    @Enabled BIT = NULL,
    @Mode NVARCHAR(20) = NULL,
    @Vpa NVARCHAR(120) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Gateways
    SET Enabled = ISNULL(@Enabled, Enabled),
        Mode = ISNULL(@Mode, Mode),
        Vpa = ISNULL(@Vpa, Vpa)
    WHERE Id = @GatewayId;

    SELECT * FROM dbo.Gateways WHERE Id = @GatewayId;
END

