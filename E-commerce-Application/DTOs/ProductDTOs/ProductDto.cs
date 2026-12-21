using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace E_commerce_Application.DTOs.ProductDTOs
{
    public class ProductDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public int CategoryId { get; set; }

        // Card fields: a catalogue grid needs a picture and a price without a second call
        // per tile, so the list endpoints project the cheapest item price and the total stock.
        public string? ProductImage { get; set; }
        public decimal Price { get; set; }
        public decimal MaxPrice { get; set; }
        public int QtyInStock { get; set; }
    }

}
