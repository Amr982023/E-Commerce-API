using E_commerce_Application.Caching;
using E_commerce_Application.DTOs.ProductDTOs;
using E_commerce_Application.DTOs.ProductItemDTOs;
using E_commerce_Application.Interfaces.Caching;
using E_commerce_Application.Interfaces.Services;
using E_commerce_Core.Interfaces.Unit_Of_Work_Interface;
using E_commerce_Core.Models;
using Mapster;

namespace E_commerce_Application.Services
{
    public class ProductService : IProductService
    {
        private readonly IUnitOfWork _uow;
        private readonly ICacheService _cache;

        public ProductService(IUnitOfWork uow, ICacheService cache)
        {
            _uow = uow;
            _cache = cache;
        }

        // Get product by id (simple)
        public async Task<ProductDetailsDto?> GetByIdAsync(int id)
        {
            var cacheKey = CacheKeys.Product(id);

            var cached = await _cache.GetAsync<ProductDetailsDto>(cacheKey);
            if (cached is not null)
                return cached;

            var product = await _uow.Products.GetByIdAsync(id);
            if (product == null)
                return null;

            var dto = product.Adapt<ProductDetailsDto>();
            await _cache.SetAsync(cacheKey, dto);

            return dto;
        }

        // Search
        public async Task<IEnumerable<ProductDto>> SearchAsync(string term, int limit = 20)
        {
            // Deliberately not cached: the term space is unbounded and results are cheap to read.
            var products = await _uow.Products.SearchProductsAsync(term, limit);

            return ToCards(products);
        }

        // By Category
        public async Task<IEnumerable<ProductDto>> GetByCategoryAsync(int categoryId)
        {
            var cacheKey = CacheKeys.ProductsByCategory(categoryId);

            var cached = await _cache.GetAsync<List<ProductDto>>(cacheKey);
            if (cached is not null)
                return cached;

            var products = await _uow.Products.GetProductsByCategoryAsync(categoryId);
            var dtos = ToCards(products);

            await _cache.SetAsync(cacheKey, dtos);

            return dtos;
        }

        // Best Selling
        public async Task<IEnumerable<ProductDto>> GetBestSellingAsync(int limit = 10)
        {
            var products = await _uow.Products.GetBestSellingProductsAsync(limit);
            return products.Adapt<IEnumerable<ProductDto>>();
        }

        // Exists?
        public Task<bool> ExistsAsync(int productId)
        {
            return _uow.Products.ProductExistsAsync(productId);
        }

        // Get full details
        public async Task<ProductDetailsDto?> GetProductWithDetailsAsync(int id)
        {
            var cacheKey = CacheKeys.ProductDetails(id);

            var cached = await _cache.GetAsync<ProductDetailsDto>(cacheKey);
            if (cached is not null)
                return cached;

            var product = await _uow.Products.GetProductWithDetails(id);
            if (product == null)
                return null;

            var dto = product.Adapt<ProductDetailsDto>();

            // Fill Category Name if exists
            if (product.Category != null)
                dto.CategoryName = product.Category.CategoryName;

            // MapToReviewDto ProductItems
            if (product.ProductItems != null)
                dto.ProductItems = product.ProductItems.Adapt<IEnumerable<ProductItemDto>>();

            await _cache.SetAsync(cacheKey, dto);

            return dto;
        }

        /// <summary>
        /// Projects products onto the card shape used by catalogue grids: the cheapest item
        /// price, the highest price for a range, and the stock left across items.
        /// </summary>
        private static List<ProductDto> ToCards(IEnumerable<Product> products)
        {
            var cards = new List<ProductDto>();

            foreach (var product in products)
            {
                var card = product.Adapt<ProductDto>();
                var items = product.ProductItems?.ToList() ?? new List<ProductItem>();

                if (items.Count > 0)
                {
                    card.Price = items.Min(item => item.Price);
                    card.MaxPrice = items.Max(item => item.Price);
                    card.QtyInStock = items.Sum(item => item.QtyInStock);

                    if (string.IsNullOrWhiteSpace(card.ProductImage))
                        card.ProductImage = items[0].ProductImage;
                }

                cards.Add(card);
            }

            return cards;
        }

        public async Task<int> CreateAsync(Create_updateProductDto dto)
        {
            var product = dto.Adapt<Product>();
            _uow.Products.Add(product);
            await _uow.CompleteAsync();

            await InvalidateAsync();

            return product.Id;
        }

        public async Task<bool> UpdateAsync(int productId, Create_updateProductDto dto)
        {
            var product = await _uow.Products.GetByIdAsync(productId);
            if (product == null)
                return false;

            // Copy onto the tracked entity instead of attaching a new one, which previously
            // left the row untouched (the old code never awaited the lookup).
            product.Name = dto.Name;
            product.Description = dto.Description;
            product.ProductImage = dto.ProductImage;
            product.CategoryId = dto.CategoryId;

            _uow.Products.Update(product);
            await _uow.CompleteAsync();

            await InvalidateAsync();

            return true;
        }

        public async Task<bool> DeleteAsync(int productId)
        {
            var product = await _uow.Products.GetByIdAsync(productId);
            if (product == null)
                return false;

            _uow.Products.Delete(product);
            await _uow.CompleteAsync();

            await InvalidateAsync();

            return true;
        }

        private async Task InvalidateAsync()
        {
            // A product write can change every cached catalogue view of it.
            await _cache.RemoveByPrefixAsync(CacheKeys.ProductPrefix);
            await _cache.RemoveByPrefixAsync(CacheKeys.VariationPrefix);
        }
    }
}
