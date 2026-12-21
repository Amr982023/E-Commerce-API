namespace E_commerce_Application.Caching
{
    /// <summary>
    /// Central key definitions so a write path can invalidate exactly what a read path cached.
    /// Only read-heavy catalogue data is cached; carts, orders and payments are always read
    /// from the database.
    /// </summary>
    public static class CacheKeys
    {
        public const string ProductPrefix = "catalogue:product";
        public const string CategoryPrefix = "catalogue:category";
        public const string VariationPrefix = "catalogue:variation";

        public static string Product(int id) => $"{ProductPrefix}:{id}";
        public static string ProductDetails(int id) => $"{ProductPrefix}:details:{id}";
        public static string ProductsByCategory(int categoryId) => $"{ProductPrefix}:by-category:{categoryId}";

        public static string CategoryTree => $"{CategoryPrefix}:tree";
        public static string CategoryParents => $"{CategoryPrefix}:parents";
        public static string CategoryChildren(int parentId) => $"{CategoryPrefix}:children:{parentId}";

        public static string Variation(int id) => $"{VariationPrefix}:{id}";
        public static string VariationWithOptions(int id) => $"{VariationPrefix}:with-options:{id}";
        public static string VariationOptions(int variationId) => $"{VariationPrefix}:options:{variationId}";
        public static string ProductVariationOptions(int productId, int variationId) => $"{VariationPrefix}:options:product:{productId}:{variationId}";
    }
}
