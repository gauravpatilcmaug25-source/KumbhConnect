using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KumbhBACK.Models;
using KumbhBACK.DTOs;

using KumbhBACK.Data;

namespace KumbhBACK.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CartController : ControllerBase
    {
        private readonly ApplicationDbContext context;

        public CartController(ApplicationDbContext context)
        {
            this.context = context;
        }

        // ADD TO CART
        [HttpPost("AddToCart")]
        public async Task<IActionResult> AddToCart(CartAddDto dto)
        {
            var cart = await context.Carts
                .FirstOrDefaultAsync(c => c.UserId == dto.UserId);

            if (cart == null)
            {
                cart = new Cart { UserId = dto.UserId };
                context.Carts.Add(cart);
                await context.SaveChangesAsync();
            }

            var item = await context.CartItems
                .FirstOrDefaultAsync(ci => ci.CartId == cart.CartId && ci.ProductId == dto.ProductId);

            if (item != null)
            {
                item.Quantity += dto.Quantity;
            }
            else
            {
                context.CartItems.Add(new CartItem
                {
                    CartId = cart.CartId,
                    ProductId = dto.ProductId,
                    Quantity = dto.Quantity
                });
            }

            await context.SaveChangesAsync();
            return Ok("Item added to cart");
        }

        // GET CART BY USER ID
        [HttpGet("{userId}")]
        public async Task<IActionResult> GetCart(int userId)
        {
            var cart = await context.Carts
                .Include(c => c.CartItems)
                .ThenInclude(ci => ci.Product)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
                return NotFound("Cart not found");

            var cartResponse = new
            {
                cart.CartId,
                cart.UserId,
                Items = cart.CartItems.Select(ci => new
                {
                    ci.CartItemId,
                    ci.ProductId,
                    ProductName = ci.Product.Name,
                    ci.Quantity,
                    Price = ci.Product.Price
                }).ToList()
            };

            return Ok(cartResponse);
        }

        // REMOVE SINGLE ITEM FROM CART
        [HttpDelete("RemoveItem")]
        public async Task<IActionResult> RemoveItem(int userId, int productId)
        {
            var cart = await context.Carts
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
                return NotFound("Cart not found");

            var item = await context.CartItems
                .FirstOrDefaultAsync(ci => ci.CartId == cart.CartId && ci.ProductId == productId);

            if (item == null)
                return NotFound("Item not found in cart");

            context.CartItems.Remove(item);
            await context.SaveChangesAsync();

            return Ok("Item removed from cart");
        }

        // CLEAR ENTIRE CART
        [HttpDelete("ClearCart/{userId}")]
        public async Task<IActionResult> ClearCart(int userId)
        {
            var cart = await context.Carts
                .Include(c => c.CartItems)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null)
                return NotFound("Cart not found");

            context.CartItems.RemoveRange(cart.CartItems);
            await context.SaveChangesAsync();

            return Ok("Cart cleared successfully");
        }
    }
}
