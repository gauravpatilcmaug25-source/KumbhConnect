using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using KumbhBACK.Models;
using KumbhBACK.DTOs;
using KumbhBACK.Data;

namespace KumbhBACK.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrderController : ControllerBase
    {
        private readonly ApplicationDbContext context;

        public OrderController(ApplicationDbContext context)
        {
            this.context = context;
        }
        [HttpPost("PlaceOrder/{userId}")]
        public async Task<IActionResult> PlaceOrder(int userId)
        {
            var cart = await context.Carts
                .Include(c => c.CartItems)
                .ThenInclude(ci => ci.Product)
                .FirstOrDefaultAsync(c => c.UserId == userId);

            if (cart == null || !cart.CartItems.Any())
                return BadRequest("Cart is empty");
            var totalAmount = cart.CartItems.Sum(ci => ci.Quantity * ci.Product.Price);
            var paymentId = Guid.NewGuid().ToString();
            var order = new Order
            {
                UserId = userId,
                PaymentId = paymentId, 
                TotalAmount = totalAmount,
                Status = OrderStatus.Pending,
                CreatedAt = DateTime.Now,
                OrderItems = cart.CartItems.Select(ci => new OrderItem
                {
                    ProductId = ci.ProductId,
                    Quantity = ci.Quantity,
                    Price = ci.Product.Price
                }).ToList()
            };

            context.Orders.Add(order);
            context.CartItems.RemoveRange(cart.CartItems); // clear cart items
            await context.SaveChangesAsync();

            var response = new OrderResponseDto
            {
                OrderId = order.OrderId,
                TotalAmount = order.TotalAmount,
                Status = order.Status.ToString(),
                CreatedAt = order.CreatedAt,
                Items = order.OrderItems.Select(oi => new OrderItemResponseDto
                {
                    ProductId = oi.ProductId,
                    ProductName = oi.Product.Name,
                    Quantity = oi.Quantity,
                    Price = oi.Price
                }).ToList()
            };

            return Ok(response);
        }



        [HttpGet("GetOrders/{userId}")]
        public async Task<IActionResult> GetOrders(int userId)
        {
            var orders = await context.Orders
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
                .Where(o => o.UserId == userId)
                .ToListAsync();

            var response = orders.Select(o => new OrderResponseDto
            {
                OrderId = o.OrderId,
                TotalAmount = o.TotalAmount,
                Status = o.Status.ToString(),
                CreatedAt = o.CreatedAt,
                Items = o.OrderItems.Select(oi => new OrderItemResponseDto
                {
                    ProductId = oi.ProductId,
                    ProductName = oi.Product.Name,
                    Quantity = oi.Quantity,
                    Price = oi.Price
                }).ToList()
            });

            return Ok(response);
        }

        [HttpGet("admin")]
        public async Task<IActionResult> GetAllOrdersForAdmin()
        {
            var orders = await context.Orders
                .Include(o => o.User)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .ToListAsync();

            var response = orders.Select(o => new
            {
                o.OrderId,
                o.CreatedAt,
                Status = o.Status.ToString(),
                o.TotalAmount,

                User = new
                {
                    o.User.UserId,
                    o.User.Name,
                    o.User.Email,
                    o.User.MobileNumber
                },

                Items = o.OrderItems.Select(oi => new
                {
                    oi.ProductId,
                    ProductName = oi.Product.Name,
                    oi.Quantity,
                    oi.Price
                })
            });

            return Ok(response);
        }

    }
}
