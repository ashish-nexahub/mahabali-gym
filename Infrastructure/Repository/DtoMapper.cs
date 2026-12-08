using Application.Dtos;
using Domain.Entities;
using Newtonsoft.Json;

namespace Infrastructure.Repository
{
    internal static class DtoMapper
    {
        public static MemberResponse MapMember(Member m)
        {
            return new MemberResponse
            {
                Id = m.Id,
                Name = m.Name,
                Phone = m.Phone,
                Email = m.Email,
                PlanId = m.PlanId,
                PlanName = m.PlanName,
                Status = m.Status,
                JoinDate = m.JoinDate,
                ExpiryDate = m.ExpiryDate,
                CoachId = m.CoachId,
                CoachName = m.CoachName,
                CheckedIn = m.CheckedIn,
                StreakDays = m.StreakDays,
                TotalCheckins = m.TotalCheckins,
                Goal = m.Goal,
                WeightKg = m.WeightKg,
                HeightCm = m.HeightCm,
                BodyFatPct = m.BodyFatPct,
                QrToken = m.QrToken,
                WorkoutPlan = Deserialize<List<WorkoutItemDto>>(m.WorkoutPlanJson) ?? new(),
                DietPlan = Deserialize<DietPlanDto>(m.DietPlanJson) ?? new(),
                Prs = Deserialize<List<PersonalRecordDto>>(m.PrsJson) ?? new(),
                OnboardingComplete = m.OnboardingComplete,
                EmergencyContactName = m.EmergencyContactName ?? string.Empty,
                EmergencyContactPhone = m.EmergencyContactPhone ?? string.Empty,
                AadhaarNo = m.AadhaarNo ?? string.Empty,
                Address = m.Address ?? string.Empty,
                RestingBpm = m.RestingBpm,
                HealthDeclarationAccepted = m.HealthDeclarationAccepted,
                TermsAccepted = m.TermsAccepted,
                SignedName = m.SignedName ?? string.Empty
            };
        }

        public static StaffResponse MapStaff(Staff s)
        {
            return new StaffResponse
            {
                Id = s.Id,
                Role = s.Role,
                Name = s.Name,
                Title = s.Title,
                Phone = s.Phone,
                Email = s.Email,
                Shift = s.Shift,
                Specialty = s.Specialty,
                ExperienceYears = s.ExperienceYears,
                Rating = s.Rating,
                BaseSalary = s.BaseSalary,
                Commission = s.Commission,
                Deductions = s.Deductions,
                OnDuty = s.OnDuty,
                SessionsCompletedMonth = s.SessionsCompletedMonth,
                AvatarInitials = s.AvatarInitials,
                OpenLocationAllowed = s.OpenLocationAllowed
            };
        }

        public static PlanResponse MapPlan(Plan p)
        {
            return new PlanResponse
            {
                Id = p.Id,
                Name = p.Name,
                DurationDays = p.DurationDays,
                Price = p.Price,
                Badge = p.Badge,
                Description = p.Description,
                Features = Deserialize<List<string>>(p.FeaturesJson) ?? new(),
                IsRecommended = p.IsRecommended
            };
        }

        public static TransactionResponse MapTransaction(GymTransaction t)
        {
            return new TransactionResponse
            {
                Id = t.Id,
                ReceiptNo = t.ReceiptNo,
                MemberId = t.MemberId,
                MemberName = t.MemberName,
                Item = t.Item,
                Gateway = t.Gateway,
                MethodDetail = t.MethodDetail,
                BaseAmount = t.BaseAmount,
                GstAmount = t.GstAmount,
                Amount = t.Amount,
                Status = t.Status,
                CreatedAt = t.CreatedAt.ToString("O")
            };
        }

        public static AttendanceLogResponse MapAttendance(AttendanceLog a)
        {
            return new AttendanceLogResponse
            {
                Id = a.Id,
                MemberId = a.MemberId,
                MemberName = a.MemberName,
                Type = a.Type,
                Date = a.LogDate,
                Time = a.LogTime,
                Zone = a.Zone
            };
        }

        public static StaffPunchLogResponse MapPunch(StaffPunchLog p)
        {
            return new StaffPunchLogResponse
            {
                Id = p.Id,
                StaffId = p.StaffId,
                StaffName = p.StaffName,
                Role = p.Role,
                Action = p.Action,
                Date = p.PunchDate,
                Time = p.PunchTime,
                Latitude = p.Latitude,
                Longitude = p.Longitude,
                LocationLabel = p.LocationLabel
            };
        }

        public static ExpenseResponse MapExpense(Expense ex)
        {
            return new ExpenseResponse
            {
                Id = ex.Id,
                ExpenseDate = ex.ExpenseDate,
                Category = ex.Category,
                Title = ex.Title,
                Vendor = ex.Vendor ?? string.Empty,
                InvoiceRef = ex.InvoiceRef ?? string.Empty,
                BaseAmount = ex.BaseAmount,
                GstInputAmount = ex.GstInputAmount,
                Amount = ex.Amount,
                PaymentMode = ex.PaymentMode,
                Notes = ex.Notes ?? string.Empty,
                CreatedAt = ex.CreatedAt.ToString("O"),
                CreatedBy = ex.CreatedBy,
                ModifiedBy = ex.ModifiedBy,
                ModifiedDate = ex.ModifiedDate?.ToString("O")
            };
        }

        public static T? Deserialize<T>(string? json) where T : class
        {
            if (string.IsNullOrWhiteSpace(json))
            {
                return null;
            }

            try
            {
                return JsonConvert.DeserializeObject<T>(json);
            }
            catch
            {
                return null;
            }
        }
    }
}
