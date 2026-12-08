using Application.Dtos;
using Application.Interfaces;
using Application.RequestHelper;
using Dapper;
using Domain.Entities;
using Domain.Extensions;
using Microsoft.Extensions.Logging;
using Newtonsoft.Json;
using System.Data;

namespace Infrastructure.Repository
{
    public class MemberRepository : IMemberRepository
    {
        private readonly IDbConnection _dbConnection;
        private readonly ILogger<MemberRepository> _logger;

        public MemberRepository(
            IDbConnection dbConnection,
            ILogger<MemberRepository> logger)
        {
            _dbConnection = dbConnection ?? throw new ArgumentNullException(nameof(dbConnection));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        public async Task<PagedResponse<MemberResponse>> GetMembersPagedAsync(
            PaginationParams paginationParams,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@SearchTerm", paginationParams.SearchTerm);
            parameters.Add("@PageNumber", paginationParams.PageNumber);
            parameters.Add("@PageSize", paginationParams.PageSize);
            parameters.Add("@OrderBy", paginationParams.OrderBy ?? "JoinDate DESC");

            using var multi = await _dbConnection.QueryMultipleAsync(
                new CommandDefinition(
                    Constants.Constants.Members.GetMembersPaged,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            var rows = (await multi.ReadAsync<Member>()).ToList();
            var totalCount = await multi.ReadFirstOrDefaultAsync<int>();

            var pageSize = Math.Clamp(paginationParams.PageSize, 1, 100);
            var meta = new MetaData
            {
                CurrentPage = Math.Max(1, paginationParams.PageNumber),
                PageSize = pageSize,
                TotalCount = totalCount,
                TotalPages = (int)Math.Ceiling(totalCount / (double)pageSize)
            };

            return new PagedResponse<MemberResponse>
            {
                Pagination = meta,
                Results = rows.Select(DtoMapper.MapMember).ToList()
            };
        }

        public async Task<RegisterMemberResponse> RegisterMemberAsync(
            MemberRequest request,
            string actor,
            CancellationToken cancellationToken)
        {
            var email = !string.IsNullOrWhiteSpace(request.Email)
                ? request.Email.Trim()
                : $"{request.Name.Trim().ToLowerInvariant().Replace(" ", ".")}@mahabaligym.in";

            var parameters = new DynamicParameters();
            parameters.Add("@Name", request.Name.Trim());
            parameters.Add("@Phone", request.Phone.Trim());
            parameters.Add("@Email", email);
            parameters.Add("@PasswordHash", request.Password.ToSha256Hex());
            parameters.Add("@PlanId", string.IsNullOrWhiteSpace(request.PlanId) ? "yoddha-quarterly" : request.PlanId);
            parameters.Add("@CoachId", string.IsNullOrWhiteSpace(request.CoachId) ? "UNASSIGNED" : request.CoachId);
            parameters.Add("@Goal", string.IsNullOrWhiteSpace(request.Goal) ? "Strength & Conditioning" : request.Goal);
            parameters.Add("@WeightKg", request.WeightKg);
            parameters.Add("@HeightCm", request.HeightCm);
            parameters.Add("@Actor", actor.NormalizeActor("SELF-REGISTRATION"));

            var member = await _dbConnection.QueryFirstOrDefaultAsync<Member>(
                new CommandDefinition(
                    Constants.Constants.Members.RegisterMember,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new InvalidOperationException("Member registration failed.");

            _logger.LogInformation("Registered member {MemberId} ({Name})", member.Id, member.Name);

            return new RegisterMemberResponse
            {
                Member = DtoMapper.MapMember(member),
                Credentials = new AuthSessionResponse
                {
                    UserId = member.Id,
                    Role = "member",
                    Name = member.Name,
                    Email = member.Email,
                    Phone = member.Phone
                }
            };
        }

        public async Task<object> CompleteOnboardingAsync(
            string memberId,
            CompleteOnboardingRequest request,
            string actor,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@MemberId", memberId);
            parameters.Add("@EmergencyContactName", request.EmergencyContactName.Trim());
            parameters.Add("@EmergencyContactPhone", request.EmergencyContactPhone.Trim());
            parameters.Add("@AadhaarNo", request.AadhaarNo.Trim());
            parameters.Add("@Address", request.Address.Trim());
            parameters.Add("@WeightKg", request.WeightKg > 0 ? request.WeightKg : 72);
            parameters.Add("@HeightCm", request.HeightCm > 0 ? request.HeightCm : 174);
            parameters.Add("@RestingBpm", request.RestingBpm > 0 ? request.RestingBpm : 72);
            parameters.Add("@SignedName", request.SignedName.Trim());
            parameters.Add("@Actor", actor.NormalizeActor(memberId));

            var member = await _dbConnection.QueryFirstOrDefaultAsync<Member>(
                new CommandDefinition(
                    Constants.Constants.Members.CompleteMemberOnboarding,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new KeyNotFoundException($"Member '{memberId}' not found.");

            return new
            {
                memberId = member.Id,
                onboardingComplete = member.OnboardingComplete
            };
        }

        public async Task<object> ToggleCheckinAsync(string memberId, CancellationToken cancellationToken)
        {
            var now = DateTime.Now;
            var parameters = new DynamicParameters();
            parameters.Add("@MemberId", memberId);
            parameters.Add("@LogDate", now.ToString("yyyy-MM-dd"));
            parameters.Add("@LogTime", now.ToString("hh:mm tt"));

            var member = await _dbConnection.QueryFirstOrDefaultAsync<Member>(
                new CommandDefinition(
                    Constants.Constants.Members.ToggleMemberCheckin,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new KeyNotFoundException($"Member '{memberId}' not found.");

            return new
            {
                member = new
                {
                    id = member.Id,
                    name = member.Name,
                    checkedIn = member.CheckedIn
                }
            };
        }

        public async Task<object> ToggleWorkoutBlockAsync(
            string memberId,
            string day,
            CancellationToken cancellationToken)
        {
            var existing = await _dbConnection.QueryFirstOrDefaultAsync<Member>(
                new CommandDefinition(
                    Constants.Constants.Members.GetMemberById,
                    new { MemberId = memberId },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new KeyNotFoundException($"Member '{memberId}' not found.");

            var plan = DtoMapper.Deserialize<List<WorkoutItemDto>>(existing.WorkoutPlanJson) ?? new();
            foreach (var item in plan.Where(w => string.Equals(w.Day, day, StringComparison.OrdinalIgnoreCase)))
            {
                item.Completed = !item.Completed;
            }

            await _dbConnection.ExecuteAsync(
                new CommandDefinition(
                    Constants.Constants.Members.ToggleWorkoutBlock,
                    new
                    {
                        MemberId = memberId,
                        WorkoutPlanJson = JsonConvert.SerializeObject(plan)
                    },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { ok = true };
        }

        public async Task<object> UpdateMemberProfileAsync(
            string memberId,
            UpdateMemberProfileRequest request,
            string actor,
            CancellationToken cancellationToken)
        {
            var existing = await _dbConnection.QueryFirstOrDefaultAsync<Member>(
                new CommandDefinition(
                    Constants.Constants.Members.GetMemberById,
                    new { MemberId = memberId },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new KeyNotFoundException($"Member '{memberId}' not found.");

            string? coachName = null;
            if (!string.IsNullOrWhiteSpace(request.CoachId))
            {
                coachName = await _dbConnection.QueryFirstOrDefaultAsync<string>(
                    new CommandDefinition(
                        Constants.Constants.Staff.GetStaffNameById,
                        new { StaffId = request.CoachId },
                        commandType: CommandType.StoredProcedure,
                        cancellationToken: cancellationToken));
            }

            string? mergedDietJson = null;
            if (request.DietPlan != null)
            {
                var currentDiet = DtoMapper.Deserialize<DietPlanDto>(existing.DietPlanJson) ?? new DietPlanDto();
                if (request.DietPlan.Calories > 0) currentDiet.Calories = request.DietPlan.Calories;
                if (request.DietPlan.ProteinG > 0) currentDiet.ProteinG = request.DietPlan.ProteinG;
                if (request.DietPlan.CarbsG > 0) currentDiet.CarbsG = request.DietPlan.CarbsG;
                if (request.DietPlan.FatsG > 0) currentDiet.FatsG = request.DietPlan.FatsG;
                if (!string.IsNullOrWhiteSpace(request.DietPlan.Notes)) currentDiet.Notes = request.DietPlan.Notes;
                mergedDietJson = JsonConvert.SerializeObject(currentDiet);
            }

            string? updatedPrsJson = null;
            if (request.NewPr != null &&
                !string.IsNullOrWhiteSpace(request.NewPr.Lift) &&
                !string.IsNullOrWhiteSpace(request.NewPr.Value))
            {
                var prs = DtoMapper.Deserialize<List<PersonalRecordDto>>(existing.PrsJson) ?? new();
                prs.Insert(0, new PersonalRecordDto
                {
                    Lift = request.NewPr.Lift,
                    Value = request.NewPr.Value,
                    Date = DateTime.UtcNow.ToString("yyyy-MM-dd")
                });
                updatedPrsJson = JsonConvert.SerializeObject(prs);
            }

            var hasWorkoutUpdate = request.WorkoutPlan != null;

            var parameters = new DynamicParameters();
            parameters.Add("@MemberId", memberId);
            parameters.Add("@Status", request.Status);
            parameters.Add("@CoachId", request.CoachId);
            parameters.Add("@CoachName", coachName);
            parameters.Add("@WorkoutPlanJson", hasWorkoutUpdate ? JsonConvert.SerializeObject(request.WorkoutPlan) : null);
            parameters.Add("@DietPlanJson", mergedDietJson);
            parameters.Add("@PrsJson", updatedPrsJson);
            parameters.Add("@NotifyTitle", hasWorkoutUpdate ? $"Workout Split Updated for {existing.Name}" : null);
            parameters.Add("@NotifyMessage", hasWorkoutUpdate ? $"{existing.CoachName} pushed updated training blocks." : null);
            parameters.Add("@Actor", actor.NormalizeActor("ADMIN-01"));

            await _dbConnection.ExecuteAsync(
                new CommandDefinition(
                    Constants.Constants.Members.UpdateMemberProfile,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { ok = true };
        }
    }
}
