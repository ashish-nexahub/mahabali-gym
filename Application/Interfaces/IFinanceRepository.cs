using Application.Dtos;

namespace Application.Interfaces
{
    public interface IFinanceRepository
    {
        Task<CheckoutPaymentResponse> ProcessPaymentCheckoutAsync(
            CheckoutPaymentRequest request,
            string actor,
            CancellationToken cancellationToken);

        Task<object> ToggleGatewayAsync(
            string gatewayId,
            ToggleGatewayRequest request,
            CancellationToken cancellationToken);

        Task<object> AddExpenseAsync(
            AddExpenseRequest request,
            string actor,
            CancellationToken cancellationToken);

        Task<object> DeleteExpenseAsync(
            string expenseId,
            string actor,
            CancellationToken cancellationToken);

        Task<object> UpdateTransactionStatusAsync(
            string transactionId,
            string status,
            string actor,
            CancellationToken cancellationToken);
    }
}
