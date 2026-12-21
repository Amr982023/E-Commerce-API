using System.Security.Claims;
using E_commerce_Application.DTOs.CheckoutDTOs;
using E_commerce_Application.Exceptions;
using E_commerce_Application.Interfaces.Services;
using E_commerce.api.Filters;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace E_commerce.api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CheckoutController : ControllerBase
    {
        private readonly ICheckoutService _checkout;

        public CheckoutController(ICheckoutService checkout)
        {
            _checkout = checkout;
        }

        // ========================= PLACE AN ORDER =========================
        // POST: api/checkout
        // Requires the Idempotency-Key header: a retried checkout returns the same order and the
        // same payment intent instead of charging twice or creating a duplicate order.
        [HttpPost]
        [Idempotent]
        [EnableRateLimiting("fixed")]
        [ProducesResponseType(typeof(CheckoutResultDto), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<ActionResult<CheckoutResultDto>> Checkout([FromBody] CheckoutRequestDto request, CancellationToken cancellationToken)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var result = await _checkout.CreateOrderAsync(CurrentAccountId(), request, Request.Headers[IdempotencyFilter.HeaderName].ToString(), cancellationToken);

            return Created($"/api/shoporder/{result.OrderId}/details", result);
        }

        // ========================= PRICE THE CART =========================
        // POST: api/checkout/quote
        // Same pricing path as checkout, but nothing is reserved or created: the checkout page
        // shows the server's numbers (and rejects a bad coupon) before the customer pays.
        [HttpPost("quote")]
        [ProducesResponseType(typeof(CheckoutQuoteDto), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public async Task<ActionResult<CheckoutQuoteDto>> Quote([FromBody] CheckoutRequestDto request, CancellationToken cancellationToken)
        {
            var quote = await _checkout.QuoteAsync(CurrentAccountId(), request, cancellationToken);
            return Ok(quote);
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
