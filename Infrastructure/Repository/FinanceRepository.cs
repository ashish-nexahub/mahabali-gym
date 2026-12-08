using Application.Dtos;
using Application.Interfaces;
using Dapper;
using Domain.Entities;
using Domain.Extensions;
using System.Data;

namespace Infrastructure.Repository
{
    public class FinanceRepository : IFinanceRepository
    {
        private readonly IDbConnection _dbConnection;
        private readonly IMemberRepository _memberRepository;

        public FinanceRepository(
            IDbConnection dbConnection,
            IMemberRepository memberRepository)
        {
            _dbConnection = dbConnection ?? throw new ArgumentNullException(nameof(dbConnection));
            _memberRepository = memberRepository ?? throw new ArgumentNullException(nameof(memberRepository));
        }

        public async Task<CheckoutPaymentResponse> ProcessPaymentCheckoutAsync(
            CheckoutPaymentRequest request,
            string actor,
            CancellationToken cancellationToken)
        {
            var resolvedMemberId = request.MemberId;
            MemberResponse? createdMember = null;

            if (string.IsNullOrWhiteSpace(resolvedMemberId) && !string.IsNullOrWhiteSpace(request.MemberName))
            {
                var reg = await _memberRepository.RegisterMemberAsync(
                    new MemberRequest
                    {
                        Name = request.MemberName,
                        Phone = string.IsNullOrWhiteSpace(request.MemberPhone) ? "+91 98000 00000" : request.MemberPhone,
                        Email = request.MemberEmail,
                        Password = string.IsNullOrWhiteSpace(request.Password) ? "pass123" : request.Password,
                        PlanId = request.PlanId
                    },
                    actor,
                    cancellationToken);

                resolvedMemberId = reg.Member.Id;
                createdMember = reg.Member;
            }

            var parameters = new DynamicParameters();
            parameters.Add("@MemberId", resolvedMemberId);
            parameters.Add("@MemberName", request.MemberName);
            parameters.Add("@MemberPhone", request.MemberPhone);
            parameters.Add("@PlanId", string.IsNullOrWhiteSpace(request.PlanId) ? "yoddha-quarterly" : request.PlanId);
            parameters.Add("@GatewayId", string.IsNullOrWhiteSpace(request.GatewayId) ? "razorpay" : request.GatewayId);
            parameters.Add("@MethodDetail", request.MethodDetail);
            parameters.Add("@CustomAmount", request.CustomAmount, DbType.Int32);
            parameters.Add("@ItemLabel", request.ItemLabel);
            parameters.Add("@Actor", actor.NormalizeActor(request.MemberName ?? "POS-COUNTER"));

            var txn = await _dbConnection.QueryFirstOrDefaultAsync<GymTransaction>(
                new CommandDefinition(
                    Constants.Constants.Finance.ProcessPaymentCheckout,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new InvalidOperationException("Payment checkout failed.");

            return new CheckoutPaymentResponse
            {
                Transaction = DtoMapper.MapTransaction(txn),
                Member = createdMember
            };
        }

        public async Task<object> ToggleGatewayAsync(
            string gatewayId,
            ToggleGatewayRequest request,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@GatewayId", gatewayId);
            parameters.Add("@Enabled", request.Enabled, DbType.Boolean);
            parameters.Add("@Mode", request.Mode);
            parameters.Add("@Vpa", request.Vpa);

            var gw = await _dbConnection.QueryFirstOrDefaultAsync<GatewayConfig>(
                new CommandDefinition(
                    Constants.Constants.Finance.ToggleGateway,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { gateway = gw };
        }

        public async Task<object> AddExpenseAsync(
            AddExpenseRequest request,
            string actor,
            CancellationToken cancellationToken)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@ExpenseDate", string.IsNullOrWhiteSpace(request.ExpenseDate) ? DateTime.UtcNow.ToString("yyyy-MM-dd") : request.ExpenseDate);
            parameters.Add("@Category", string.IsNullOrWhiteSpace(request.Category) ? "Other Business Expense" : request.Category);
            parameters.Add("@Title", request.Title.Trim());
            parameters.Add("@Vendor", request.Vendor ?? string.Empty);
            parameters.Add("@InvoiceRef", request.InvoiceRef ?? string.Empty);
            parameters.Add("@BaseAmount", request.BaseAmount);
            parameters.Add("@GstInputAmount", Math.Max(0, request.GstInputAmount ?? 0));
            parameters.Add("@PaymentMode", string.IsNullOrWhiteSpace(request.PaymentMode) ? "Bank Transfer / NEFT" : request.PaymentMode);
            parameters.Add("@Notes", request.Notes ?? string.Empty);
            parameters.Add("@Actor", actor.NormalizeActor("ADMIN-01"));

            var expense = await _dbConnection.QueryFirstOrDefaultAsync<Expense>(
                new CommandDefinition(
                    Constants.Constants.Finance.AddExpense,
                    parameters,
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new InvalidOperationException("Failed to log expense.");

            return new { expense = DtoMapper.MapExpense(expense) };
        }

        public async Task<object> DeleteExpenseAsync(
            string expenseId,
            string actor,
            CancellationToken cancellationToken)
        {
            var deletedId = await _dbConnection.QueryFirstOrDefaultAsync<string>(
                new CommandDefinition(
                    Constants.Constants.Finance.DeleteExpense,
                    new { ExpenseId = expenseId, Actor = actor.NormalizeActor("ADMIN-01") },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken));

            return new { deletedId = deletedId ?? expenseId };
        }

        public async Task<object> UpdateTransactionStatusAsync(
            string transactionId,
            string status,
            string actor,
            CancellationToken cancellationToken)
        {
            if (status is not ("Captured" or "Pending" or "Refunded"))
            {
                throw new ArgumentException("Status must be Captured, Pending, or Refunded.");
            }

            var txn = await _dbConnection.QueryFirstOrDefaultAsync<GymTransaction>(
                new CommandDefinition(
                    Constants.Constants.Finance.UpdateTransactionStatus,
                    new { TransactionId = transactionId, Status = status, Actor = actor.NormalizeActor("ADMIN-01") },
                    commandType: CommandType.StoredProcedure,
                    cancellationToken: cancellationToken))
                ?? throw new KeyNotFoundException("Transaction not found.");

            return new
            {
                transaction = new
                {
                    id = txn.Id,
                    status = txn.Status
                }
            };
        }
    }
}
