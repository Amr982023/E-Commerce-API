using System.Security.Claims;
using System.Text;
using E_commerce_Application.DTOs.PaymentDTOs;
using E_commerce_Application.Exceptions;
using E_commerce_Application.Interfaces.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace E_commerce.api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentController : ControllerBase
    {
        private readonly IPaymentService _payments;

        public PaymentController(IPaymentService payments)
        {
            _payments = payments;
        }

        // ========================= CREATE PAYMENT INTENT =========================
        // POST: api/payment/orders/5/intent
        // The Idempotency-Key header is required: repeating the call with the same key
        // returns the same intent instead of charging the customer twice.
        [Authorize]
        [EnableRateLimiting("fixed")]
        [HttpPost("orders/{orderId:int}/intent")]
        [ProducesResponseType(typeof(PaymentIntentResponseDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<ActionResult<PaymentIntentResponseDto>> CreateIntent(
            int orderId,
            [FromHeader(Name = "Idempotency-Key")] string? idempotencyKey,
            CancellationToken cancellationToken)
        {
            if (orderId <= 0)
                return BadRequest("Invalid order ID.");

            if (string.IsNullOrWhiteSpace(idempotencyKey))
                return BadRequest("The Idempotency-Key header is required.");

            var result = await _payments.CreateIntentForOrderAsync(CurrentAccountId(), orderId, idempotencyKey, cancellationToken);
            return Ok(result);
        }

        // ========================= PAYMENT STATE FOR AN ORDER =========================
        // GET: api/payment/orders/5
        [Authorize]
        [HttpGet("orders/{orderId:int}")]
        [ProducesResponseType(typeof(PaymentDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<ActionResult<PaymentDto>> GetForOrder(int orderId, CancellationToken cancellationToken)
        {
            if (orderId <= 0)
                return BadRequest("Invalid order ID.");

            var payment = await _payments.GetForOrderAsync(CurrentAccountId(), orderId, cancellationToken);
            if (payment == null) return NotFound();

            return Ok(payment);
        }

        // ========================= PROVIDER WEBHOOK =========================
        // POST: api/payment/webhook
        // Anonymous by design: the provider calls it. Authenticity comes from the signature
        // header, which is verified before anything is applied. Deliberately not rate limited
        // so bursts of provider events are not dropped.
        [AllowAnonymous]
        [HttpPost("webhook")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<IActionResult> Webhook(
            [FromHeader(Name = "Stripe-Signature")] string? signature,
            CancellationToken cancellationToken)
        {
            Request.EnableBuffering();

            using var reader = new StreamReader(Request.Body, Encoding.UTF8, detectEncodingFromByteOrderMarks: false, leaveOpen: true);
            var payload = await reader.ReadToEndAsync(cancellationToken);

            if (string.IsNullOrWhiteSpace(signature))
                throw new PaymentSignatureException("The webhook request is missing its signature header.");

            await _payments.HandleWebhookAsync(payload, signature, cancellationToken);
            return Ok();
        }

        private int CurrentAccountId()
        {
            var value = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(value, out var accountId) || accountId <= 0)
                throw new UnauthorizedAppException("The access token does not identify an account.");

            return accountId;
        }
    }
}
