namespace Application.Dtos
{
    public class UpdateGeofenceRequest
    {
        public double Lat { get; set; }
        public double Lng { get; set; }
        public int GeofenceRadiusMeters { get; set; }
    }

    public class SavePlanRequest
    {
        public string? Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int DurationDays { get; set; }
        public int Price { get; set; }
        public string? Badge { get; set; }
        public string? Description { get; set; }
        public object? Features { get; set; }
        public bool IsRecommended { get; set; }
    }

    public class RestoreRecordRequest
    {
        public string EntityType { get; set; } = string.Empty;
        public string RecordId { get; set; } = string.Empty;
    }
}
