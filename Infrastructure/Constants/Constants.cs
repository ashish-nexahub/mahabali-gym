namespace Infrastructure.Constants
{
    public class Constants
    {
        public class Auth
        {
            public const string AuthenticateUser = "AuthenticateUser";
            public const string ResetUserPassword = "ResetUserPassword";
            public const string GetUsernameById = "GetUsernameById";
        }

        public class GymRead
        {
            public const string GetFullGymState = "GetFullGymState";
            public const string GetAdminLiveMovement = "GetAdminLiveMovement";
            public const string GetAuditTrail = "GetAuditTrail";
        }

        public class Members
        {
            public const string GetMembersPaged = "GetMembersPaged";
            public const string GetMemberById = "GetMemberById";
            public const string RegisterMember = "RegisterMember";
            public const string CompleteMemberOnboarding = "CompleteMemberOnboarding";
            public const string ToggleMemberCheckin = "ToggleMemberCheckin";
            public const string ToggleWorkoutBlock = "ToggleWorkoutBlock";
            public const string UpdateMemberProfile = "UpdateMemberProfile";
        }

        public class Staff
        {
            public const string GetStaffNameById = "GetStaffNameById";
            public const string CreateStaff = "CreateStaff";
            public const string PunchStaffLocation = "PunchStaffLocation";
            public const string SetStaffOpenLocation = "SetStaffOpenLocation";
            public const string SubmitAttendanceRequest = "SubmitAttendanceRequest";
            public const string ReviewAttendanceRequest = "ReviewAttendanceRequest";
            public const string GenerateSalarySlip = "GenerateSalarySlip";
        }

        public class Finance
        {
            public const string ProcessPaymentCheckout = "ProcessPaymentCheckout";
            public const string ToggleGateway = "ToggleGateway";
            public const string AddExpense = "AddExpense";
            public const string DeleteExpense = "DeleteExpense";
            public const string UpdateTransactionStatus = "UpdateTransactionStatus";
        }

        public class Operations
        {
            public const string ToggleHousekeepingTask = "ToggleHousekeepingTask";
            public const string CreateHousekeepingTask = "CreateHousekeepingTask";
            public const string ReportMaintenanceIssue = "ReportMaintenanceIssue";
            public const string UpdateMaintenanceStatus = "UpdateMaintenanceStatus";
            public const string RequestMaterialRequirement = "RequestMaterialRequirement";
            public const string UpdateMaterialRequirementStatus = "UpdateMaterialRequirementStatus";
            public const string CreateNotification = "CreateNotification";
            public const string MarkNotificationsRead = "MarkNotificationsRead";
            public const string SavePlan = "SavePlan";
            public const string DeletePlan = "DeletePlan";
            public const string UpdateGeofenceSettings = "UpdateGeofenceSettings";
            public const string RaiseItSupportTicket = "RaiseItSupportTicket";
            public const string UpdateItSupportTicket = "UpdateItSupportTicket";
            public const string RestoreSoftDeletedRecord = "RestoreSoftDeletedRecord";
        }
    }
}
