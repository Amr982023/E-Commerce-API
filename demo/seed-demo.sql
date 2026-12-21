-- NOUR storefront demo data.
-- Load after the API has created the schema: psql "$CONN" -f demo/seed-demo.sql
BEGIN;

-- Countries
INSERT INTO "Countries" ("Id","Name","Code") VALUES (1,'Egypt','EG'),
(2,'United Arab Emirates','AE'),
(3,'Saudi Arabia','SA'),
(4,'United Kingdom','GB'),
(5,'Germany','DE');

-- Shipping methods
INSERT INTO "ShippingMethods" ("Id","Name","Price") VALUES (1,'Standard delivery',75.0),
(2,'Express delivery',150.0),
(3,'Pickup point',35.0);

-- Categories
INSERT INTO "ProductCategories" ("Id","CategoryName","ParentCategoryId") VALUES (1,'Leather Goods',NULL),
(2,'Ceramics',NULL),
(3,'Lighting',NULL),
(4,'Textiles',NULL),
(5,'Totes & Bags',1),
(6,'Small Leather Goods',1),
(7,'Vases',2),
(8,'Tableware',2),
(9,'Table Lamps',3),
(10,'Pendant Lights',3),
(11,'Throws',4),
(12,'Cushions',4);

-- Variations and their options
INSERT INTO "Variations" ("Id","CategoryId","Name") VALUES (1,1,'Colour'),
(2,2,'Colour'),
(3,3,'Finish'),
(4,4,'Colour');
INSERT INTO "VariationOptions" ("Id","VariationId","Value") VALUES (1,1,'Tan'),
(2,1,'Espresso'),
(3,1,'Black'),
(4,1,'Clay'),
(5,2,'Ivory'),
(6,2,'Sand'),
(7,2,'Slate'),
(8,3,'Brass'),
(9,3,'Matte Black'),
(10,3,'Bone'),
(11,4,'Oat'),
(12,4,'Moss'),
(13,4,'Ink');

-- Products
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (1,'Zahra Tote','A structured tote cut from vegetable-tanned leather, with a suede-lined interior and a single brass clasp. Carries a 14-inch laptop, a notebook and the rest of a working day.','https://images.pexels.com/photos/36364964/pexels-photo-36364964.jpeg?auto=compress&cs=tinysrgb&w=1200',5);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (2,'Nile Weekend Bag','A soft holdall in thick full-grain leather, wide enough for two nights away. Handles and a detachable shoulder strap, both riveted rather than stitched.','https://images.pexels.com/photos/26736140/pexels-photo-26736140.jpeg?auto=compress&cs=tinysrgb&w=1200',5);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (3,'Sahara Shopper','An unlined shopper in canvas and leather that softens with use. Rolled handles, one interior pocket, no hardware.','https://images.pexels.com/photos/22432983/pexels-photo-22432983.jpeg?auto=compress&cs=tinysrgb&w=1200',5);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (4,'Cairo Card Holder','Four card slots and a centre pocket in a single folded piece of leather. No lining, no logo, no stitching on the face.','https://images.pexels.com/photos/33109351/pexels-photo-33109351.jpeg?auto=compress&cs=tinysrgb&w=1200',6);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (5,'Atelier Bifold Wallet','A slim bifold with six card slots and a full-width note compartment. Edges are painted by hand in four passes.','https://images.pexels.com/photos/33277784/pexels-photo-33277784.jpeg?auto=compress&cs=tinysrgb&w=1200',6);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (6,'Luxor Key Pouch','A small pouch for keys and cards that clips to a bag strap. Brass zip, leather pull.','https://images.pexels.com/photos/14402038/pexels-photo-14402038.jpeg?auto=compress&cs=tinysrgb&w=1200',6);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (7,'Silhouette Vase','A wheel-thrown stoneware vase with a narrow neck and an unglazed foot. Each one is slightly different in height.','https://images.pexels.com/photos/8217302/pexels-photo-8217302.jpeg?auto=compress&cs=tinysrgb&w=1200',7);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (8,'Terra Bud Vase','A small hand-built vase for a single stem. Matte glaze outside, clear inside so it holds water cleanly.','https://images.pexels.com/photos/5793958/pexels-photo-5793958.jpeg?auto=compress&cs=tinysrgb&w=1200',7);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (9,'Column Vase','A tall sculptural vase thrown in two parts and joined while the clay is still wet. Unglazed outside.','https://images.pexels.com/photos/38927323/pexels-photo-38927323.jpeg?auto=compress&cs=tinysrgb&w=1200',7);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (10,'Rim Dinner Bowl','A wide, shallow bowl with a pronounced rim, glazed in a soft matte finish. Dishwasher and oven safe.','https://images.pexels.com/photos/14380628/pexels-photo-14380628.jpeg?auto=compress&cs=tinysrgb&w=1200',8);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (11,'Studio Dinner Plate','A 27cm plate with a slightly irregular edge, pressed rather than thrown so the profile stays even.','https://images.pexels.com/photos/8251786/pexels-photo-8251786.jpeg?auto=compress&cs=tinysrgb&w=1200',8);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (12,'Clay Serving Bowl','A deep serving bowl for a table centre. Heavy enough to stay put, wide enough to serve six.','https://images.pexels.com/photos/7674572/pexels-photo-7674572.jpeg?auto=compress&cs=tinysrgb&w=1200',8);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (13,'Halo Table Lamp','A dome shade over a turned oak base, with a dimmable warm LED and a fabric flex. Casts a circle of light, not a glare.','https://images.pexels.com/photos/38986381/pexels-photo-38986381.jpeg?auto=compress&cs=tinysrgb&w=1200',9);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (14,'Dune Ceramic Lamp','A ceramic body with a hand-cut linen shade, made for a bedside table. In-line switch on the cord.','https://images.pexels.com/photos/4612403/pexels-photo-4612403.jpeg?auto=compress&cs=tinysrgb&w=1200',9);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (15,'Noir Reading Lamp','A narrow-beam reading lamp in powder-coated steel, adjustable through 40 degrees.','https://images.pexels.com/photos/33096005/pexels-photo-33096005.jpeg?auto=compress&cs=tinysrgb&w=1200',9);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (16,'Orb Pendant','An opal glass sphere on a brass canopy and braided flex. Soft, even light with no visible bulb.','https://images.pexels.com/photos/38132516/pexels-photo-38132516.jpeg?auto=compress&cs=tinysrgb&w=1200',10);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (17,'Line Pendant','A single machined tube, 90cm, hung horizontally over a table. Includes 2m of adjustable cable.','https://images.pexels.com/photos/29012626/pexels-photo-29012626.jpeg?auto=compress&cs=tinysrgb&w=1200',10);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (18,'Amber Glass Pendant','Hand-blown amber glass with a visible filament bulb. Warm, low light for a corner.','https://images.pexels.com/photos/41748402/pexels-photo-41748402.jpeg?auto=compress&cs=tinysrgb&w=1200',10);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (19,'Oat Linen Throw','Stonewashed linen in a heavy weight, finished with a hand-knotted fringe. Softens with every wash.','https://images.pexels.com/photos/6123227/pexels-photo-6123227.jpeg?auto=compress&cs=tinysrgb&w=1200',11);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (20,'Moss Wool Throw','Woven in a small mill from undyed lambswool with a moss overcheck. Warm without weight.','https://images.pexels.com/photos/8966047/pexels-photo-8966047.jpeg?auto=compress&cs=tinysrgb&w=1200',11);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (21,'Ivory Knit Throw','A chunky knit in a cotton and wool blend, made to sit at the end of a bed.','https://images.pexels.com/photos/27949558/pexels-photo-27949558.jpeg?auto=compress&cs=tinysrgb&w=1200',11);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (22,'Linen Cushion 50x50','A linen cushion cover with a concealed zip and a feather insert. Washed, not starched.','https://images.pexels.com/photos/4846459/pexels-photo-4846459.jpeg?auto=compress&cs=tinysrgb&w=1200',12);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (23,'Boucle Cushion','A bouclé cushion in a heavy loop yarn, with a plain linen reverse.','https://images.pexels.com/photos/6696905/pexels-photo-6696905.jpeg?auto=compress&cs=tinysrgb&w=1200',12);
INSERT INTO "Products" ("Id","Name","Description","ProductImage","CategoryId") VALUES (24,'Wool Cushion','A small wool cushion for a reading chair. Dense weave, piped edge.','https://images.pexels.com/photos/18266456/pexels-photo-18266456.jpeg?auto=compress&cs=tinysrgb&w=1200',12);

-- Product items (one per finish)
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (1,'NOUR-1001','https://images.pexels.com/photos/36364964/pexels-photo-36364964.jpeg?auto=compress&cs=tinysrgb&w=1200',4850,6,1);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (2,'NOUR-1002','https://images.pexels.com/photos/22432981/pexels-photo-22432981.jpeg?auto=compress&cs=tinysrgb&w=1200',5000,4,1);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (3,'NOUR-1003','https://images.pexels.com/photos/26736140/pexels-photo-26736140.jpeg?auto=compress&cs=tinysrgb&w=1200',7400,3,2);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (4,'NOUR-1004','https://images.pexels.com/photos/27046147/pexels-photo-27046147.jpeg?auto=compress&cs=tinysrgb&w=1200',7550,2,2);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (5,'NOUR-1005','https://images.pexels.com/photos/22432983/pexels-photo-22432983.jpeg?auto=compress&cs=tinysrgb&w=1200',5950,5,3);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (6,'NOUR-1006','https://images.pexels.com/photos/33109351/pexels-photo-33109351.jpeg?auto=compress&cs=tinysrgb&w=1200',850,24,4);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (7,'NOUR-1007','https://images.pexels.com/photos/33277784/pexels-photo-33277784.jpeg?auto=compress&cs=tinysrgb&w=1200',1000,12,4);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (8,'NOUR-1008','https://images.pexels.com/photos/33277784/pexels-photo-33277784.jpeg?auto=compress&cs=tinysrgb&w=1200',1450,14,5);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (9,'NOUR-1009','https://images.pexels.com/photos/33109351/pexels-photo-33109351.jpeg?auto=compress&cs=tinysrgb&w=1200',1600,9,5);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (10,'NOUR-1010','https://images.pexels.com/photos/14402038/pexels-photo-14402038.jpeg?auto=compress&cs=tinysrgb&w=1200',690,20,6);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (11,'NOUR-1011','https://images.pexels.com/photos/8217302/pexels-photo-8217302.jpeg?auto=compress&cs=tinysrgb&w=1200',1280,8,7);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (12,'NOUR-1012','https://images.pexels.com/photos/8217302/pexels-photo-8217302.jpeg?auto=compress&cs=tinysrgb&w=1200',1430,6,7);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (13,'NOUR-1013','https://images.pexels.com/photos/5793958/pexels-photo-5793958.jpeg?auto=compress&cs=tinysrgb&w=1200',640,16,8);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (14,'NOUR-1014','https://images.pexels.com/photos/5793958/pexels-photo-5793958.jpeg?auto=compress&cs=tinysrgb&w=1200',790,10,8);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (15,'NOUR-1015','https://images.pexels.com/photos/38927323/pexels-photo-38927323.jpeg?auto=compress&cs=tinysrgb&w=1200',1850,5,9);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (16,'NOUR-1016','https://images.pexels.com/photos/38927323/pexels-photo-38927323.jpeg?auto=compress&cs=tinysrgb&w=1200',2000,4,9);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (17,'NOUR-1017','https://images.pexels.com/photos/14380628/pexels-photo-14380628.jpeg?auto=compress&cs=tinysrgb&w=1200',480,30,10);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (18,'NOUR-1018','https://images.pexels.com/photos/14380628/pexels-photo-14380628.jpeg?auto=compress&cs=tinysrgb&w=1200',630,22,10);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (19,'NOUR-1019','https://images.pexels.com/photos/8251786/pexels-photo-8251786.jpeg?auto=compress&cs=tinysrgb&w=1200',520,28,11);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (20,'NOUR-1020','https://images.pexels.com/photos/8251786/pexels-photo-8251786.jpeg?auto=compress&cs=tinysrgb&w=1200',670,20,11);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (21,'NOUR-1021','https://images.pexels.com/photos/7674572/pexels-photo-7674572.jpeg?auto=compress&cs=tinysrgb&w=1200',1150,9,12);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (22,'NOUR-1022','https://images.pexels.com/photos/7674572/pexels-photo-7674572.jpeg?auto=compress&cs=tinysrgb&w=1200',1300,7,12);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (23,'NOUR-1023','https://images.pexels.com/photos/38986381/pexels-photo-38986381.jpeg?auto=compress&cs=tinysrgb&w=1200',3900,6,13);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (24,'NOUR-1024','https://images.pexels.com/photos/38986381/pexels-photo-38986381.jpeg?auto=compress&cs=tinysrgb&w=1200',4050,4,13);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (25,'NOUR-1025','https://images.pexels.com/photos/4612403/pexels-photo-4612403.jpeg?auto=compress&cs=tinysrgb&w=1200',4600,5,14);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (26,'NOUR-1026','https://images.pexels.com/photos/4612403/pexels-photo-4612403.jpeg?auto=compress&cs=tinysrgb&w=1200',4750,3,14);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (27,'NOUR-1027','https://images.pexels.com/photos/33096005/pexels-photo-33096005.jpeg?auto=compress&cs=tinysrgb&w=1200',5200,4,15);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (28,'NOUR-1028','https://images.pexels.com/photos/33096005/pexels-photo-33096005.jpeg?auto=compress&cs=tinysrgb&w=1200',5350,2,15);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (29,'NOUR-1029','https://images.pexels.com/photos/38132516/pexels-photo-38132516.jpeg?auto=compress&cs=tinysrgb&w=1200',4200,6,16);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (30,'NOUR-1030','https://images.pexels.com/photos/38132516/pexels-photo-38132516.jpeg?auto=compress&cs=tinysrgb&w=1200',4350,4,16);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (31,'NOUR-1031','https://images.pexels.com/photos/29012626/pexels-photo-29012626.jpeg?auto=compress&cs=tinysrgb&w=1200',3600,5,17);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (32,'NOUR-1032','https://images.pexels.com/photos/29012626/pexels-photo-29012626.jpeg?auto=compress&cs=tinysrgb&w=1200',3750,3,17);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (33,'NOUR-1033','https://images.pexels.com/photos/41748402/pexels-photo-41748402.jpeg?auto=compress&cs=tinysrgb&w=1200',5800,3,18);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (34,'NOUR-1034','https://images.pexels.com/photos/41748402/pexels-photo-41748402.jpeg?auto=compress&cs=tinysrgb&w=1200',5950,2,18);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (35,'NOUR-1035','https://images.pexels.com/photos/6123227/pexels-photo-6123227.jpeg?auto=compress&cs=tinysrgb&w=1200',1950,12,19);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (36,'NOUR-1036','https://images.pexels.com/photos/27949558/pexels-photo-27949558.jpeg?auto=compress&cs=tinysrgb&w=1200',2100,6,19);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (37,'NOUR-1037','https://images.pexels.com/photos/8966047/pexels-photo-8966047.jpeg?auto=compress&cs=tinysrgb&w=1200',2400,8,20);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (38,'NOUR-1038','https://images.pexels.com/photos/27949558/pexels-photo-27949558.jpeg?auto=compress&cs=tinysrgb&w=1200',1750,10,21);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (39,'NOUR-1039','https://images.pexels.com/photos/4846459/pexels-photo-4846459.jpeg?auto=compress&cs=tinysrgb&w=1200',780,22,22);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (40,'NOUR-1040','https://images.pexels.com/photos/6696905/pexels-photo-6696905.jpeg?auto=compress&cs=tinysrgb&w=1200',930,14,22);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (41,'NOUR-1041','https://images.pexels.com/photos/6696905/pexels-photo-6696905.jpeg?auto=compress&cs=tinysrgb&w=1200',950,16,23);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (42,'NOUR-1042','https://images.pexels.com/photos/18266456/pexels-photo-18266456.jpeg?auto=compress&cs=tinysrgb&w=1200',890,12,24);
INSERT INTO "ProductItems" ("Id","SKU","ProductImage","Price","QtyInStock","ProductId") VALUES (43,'NOUR-1043','https://images.pexels.com/photos/18266456/pexels-photo-18266456.jpeg?auto=compress&cs=tinysrgb&w=1200',1040,9,24);

-- Which option each item carries
INSERT INTO "ProductConfigurations" ("ProductItemId","VariationOptionId") VALUES (1,1),
(2,2),
(3,3),
(4,2),
(5,4),
(6,1),
(7,3),
(8,2),
(9,3),
(10,1),
(11,5),
(12,6),
(13,6),
(14,7),
(15,5),
(16,6),
(17,5),
(18,7),
(19,5),
(20,6),
(21,6),
(22,7),
(23,10),
(24,9),
(25,10),
(26,8),
(27,9),
(28,8),
(29,8),
(30,9),
(31,9),
(32,10),
(33,8),
(34,10),
(35,11),
(36,13),
(37,12),
(38,11),
(39,11),
(40,13),
(41,11),
(42,12),
(43,13);

-- Promotions and coupons
INSERT INTO "Promotions" ("Id","Name","Description","DiscountRate","StartDate","EndDate","Code","IsActive") VALUES (1,'Welcome offer','10% off a first order.',10,'2026-11-01T00:00:00+00','2027-03-31T23:59:59+00','WELCOME10',true);
INSERT INTO "Promotions" ("Id","Name","Description","DiscountRate","StartDate","EndDate","Code","IsActive") VALUES (2,'Ceramics season','15% off everything in Ceramics.',15,'2026-12-01T00:00:00+00','2027-01-31T23:59:59+00','CLAY15',true);
INSERT INTO "Promotions" ("Id","Name","Description","DiscountRate","StartDate","EndDate","Code","IsActive") VALUES (3,'Summer clearance','Expired: kept to show an ended code.',25,'2026-06-01T00:00:00+00','2026-08-31T23:59:59+00','SUMMER25',true);
INSERT INTO "Promotions" ("Id","Name","Description","DiscountRate","StartDate","EndDate","Code","IsActive") VALUES (4,'VIP list','Paused: kept to show a disabled code.',20,'2026-12-01T00:00:00+00','2027-06-30T23:59:59+00','VIP20',false);
INSERT INTO "PromotionCategories" ("PromotionId","CategoryId") VALUES (2,2);

-- People (passwords: Admin#2026, Seller#2026, Customer#2026)
INSERT INTO "Users" ("Id","FirstName","LastName","Phone","Email") VALUES (1,'Salma','Adel','+201000000001','salma@nour.store');
INSERT INTO "Users" ("Id","FirstName","LastName","Phone","Email") VALUES (2,'Youssef','Kamal','+201000000002','youssef@nour.store');
INSERT INTO "Users" ("Id","FirstName","LastName","Phone","Email") VALUES (3,'Layla','Hassan','+201000000003','layla@nour.store');
INSERT INTO "Users" ("Id","FirstName","LastName","Phone","Email") VALUES (4,'Omar','Fathy','+201000000004','omar@nour.store');
INSERT INTO "Accounts" ("Id","UserName","Password","CreatedAt","UserRole","UserId") VALUES (1,'admin','210000.O42A02uzmDK2Ljq4KSwJHQ==.6H2+vUBPiG3Gx/f5Etmdxfil8qdpJqUQfa8prOh8Goo=','2026-10-02T09:00:00+00',1,1);
INSERT INTO "Accounts" ("Id","UserName","Password","CreatedAt","UserRole","UserId") VALUES (2,'seller','210000.fbrUhnIqoWabViuvd6IY0g==.k7djJOrGtUEjpq18s7OY7FzpgFm0yWEEivG648sHicE=','2026-10-02T09:00:00+00',3,2);
INSERT INTO "Accounts" ("Id","UserName","Password","CreatedAt","UserRole","UserId") VALUES (3,'layla','210000.DCgPEoR3FYvubRdxcVhsOw==.OAdm8gBCLAcKuBZedRnHiJ4flxXbYJg1sok0m8qnRfc=','2026-10-02T09:00:00+00',2,3);
INSERT INTO "Accounts" ("Id","UserName","Password","CreatedAt","UserRole","UserId") VALUES (4,'omar','210000.VxJ3n0GF0hSxOhAcZfx9hg==.2paUkY4Nkw4L1OkOPU5ScyNLh8u4RWf2lbYS2hpwlz8=','2026-10-02T09:00:00+00',2,4);
INSERT INTO "Addresses" ("Id","UnitNumber","Street","Region","City","PostalCode","IsDefault","CountryId","AccountId") VALUES (1,'12','Street 9, Maadi','Cairo','Cairo','11742',true,1,1);
INSERT INTO "PaymentMethods" ("Id","PaymentTypeId","AccountId","AccountNumber","Provider","ExpiryDate","IsDefault") VALUES (1,1,1,'**** 0001','Visa','2029-04-30T00:00:00+00',true);
INSERT INTO "Addresses" ("Id","UnitNumber","Street","Region","City","PostalCode","IsDefault","CountryId","AccountId") VALUES (2,'4','Road 12, Zamalek','Cairo','Cairo','11211',true,1,2);
INSERT INTO "PaymentMethods" ("Id","PaymentTypeId","AccountId","AccountNumber","Provider","ExpiryDate","IsDefault") VALUES (2,1,2,'**** 0002','Visa','2029-04-30T00:00:00+00',true);
INSERT INTO "Addresses" ("Id","UnitNumber","Street","Region","City","PostalCode","IsDefault","CountryId","AccountId") VALUES (3,'18','Street 3, Heliopolis','Cairo','Cairo','11341',true,1,3);
INSERT INTO "PaymentMethods" ("Id","PaymentTypeId","AccountId","AccountNumber","Provider","ExpiryDate","IsDefault") VALUES (3,1,3,'**** 4242','Visa','2029-04-30T00:00:00+00',true);
INSERT INTO "Addresses" ("Id","UnitNumber","Street","Region","City","PostalCode","IsDefault","CountryId","AccountId") VALUES (4,'7','Corniche El Nil','Cairo','Cairo','11511',true,1,4);
INSERT INTO "PaymentMethods" ("Id","PaymentTypeId","AccountId","AccountNumber","Provider","ExpiryDate","IsDefault") VALUES (4,1,4,'**** 1881','Visa','2029-04-30T00:00:00+00',true);
INSERT INTO "ShoppingCarts" ("Id","AccountId") VALUES (1,1);
INSERT INTO "ShoppingCarts" ("Id","AccountId") VALUES (2,2);
INSERT INTO "ShoppingCarts" ("Id","AccountId") VALUES (3,3);
INSERT INTO "ShoppingCarts" ("Id","AccountId") VALUES (4,4);

-- Layla has two things in her bag
INSERT INTO "ShoppingCartItems" ("ShoppingCartId","ProductItemId","Qty") VALUES (3,11,1),(3,35,2);

-- Orders
INSERT INTO "Orders" ("Id","OrderDate","OrderTotalCost","UserId","PaymentMethodId","ShippingAddressId","ShippingMethodId","OrderStatusId","Currency","DiscountAmount","Subtotal","ShippingCost","TaxAmount","PaidAt") VALUES (1,'2026-12-09T12:00:00+00',4486.8,3,NULL,3,1,7,'EGP',0.0,3870.0,75.0,541.8,'2026-12-09T12:03:00+00');
INSERT INTO "Orders" ("Id","OrderDate","OrderTotalCost","UserId","PaymentMethodId","ShippingAddressId","ShippingMethodId","OrderStatusId","Currency","DiscountAmount","Subtotal","ShippingCost","TaxAmount","PaidAt") VALUES (2,'2026-12-18T12:00:00+00',1119.0,3,NULL,3,2,5,'EGP',0.0,850.0,150.0,119.0,'2026-12-18T12:03:00+00');
INSERT INTO "Orders" ("Id","OrderDate","OrderTotalCost","UserId","PaymentMethodId","ShippingAddressId","ShippingMethodId","OrderStatusId","Currency","DiscountAmount","Subtotal","ShippingCost","TaxAmount","PaidAt") VALUES (3,'2026-12-20T12:00:00+00',5676.96,3,NULL,3,1,3,'EGP',546.0,5460.0,75.0,687.96,'2026-12-20T12:03:00+00');
INSERT INTO "Orders" ("Id","OrderDate","OrderTotalCost","UserId","PaymentMethodId","ShippingAddressId","ShippingMethodId","OrderStatusId","Currency","DiscountAmount","Subtotal","ShippingCost","TaxAmount","PaidAt") VALUES (4,'2026-12-13T12:00:00+00',6379.2,4,NULL,4,1,7,'EGP',0.0,5530.0,75.0,774.2,'2026-12-13T12:03:00+00');
INSERT INTO "OrderLines" ("Id","ProductItemId","ShopOrderId","Price","Qty") VALUES (1,17,1,480,4);
INSERT INTO "OrderLines" ("Id","ProductItemId","ShopOrderId","Price","Qty") VALUES (2,35,1,1950,1);
INSERT INTO "OrderLines" ("Id","ProductItemId","ShopOrderId","Price","Qty") VALUES (3,6,2,850,1);
INSERT INTO "OrderLines" ("Id","ProductItemId","ShopOrderId","Price","Qty") VALUES (4,23,3,3900,1);
INSERT INTO "OrderLines" ("Id","ProductItemId","ShopOrderId","Price","Qty") VALUES (5,39,3,780,2);
INSERT INTO "OrderLines" ("Id","ProductItemId","ShopOrderId","Price","Qty") VALUES (6,15,4,1850,1);
INSERT INTO "OrderLines" ("Id","ProductItemId","ShopOrderId","Price","Qty") VALUES (7,37,4,2400,1);
INSERT INTO "OrderLines" ("Id","ProductItemId","ShopOrderId","Price","Qty") VALUES (8,13,4,640,2);

-- Stock already committed to the orders above
UPDATE "ProductItems" SET "QtyInStock" = "QtyInStock" - 4 WHERE "Id" = 17;
UPDATE "ProductItems" SET "QtyInStock" = "QtyInStock" - 1 WHERE "Id" = 35;
UPDATE "ProductItems" SET "QtyInStock" = "QtyInStock" - 1 WHERE "Id" = 6;
UPDATE "ProductItems" SET "QtyInStock" = "QtyInStock" - 1 WHERE "Id" = 23;
UPDATE "ProductItems" SET "QtyInStock" = "QtyInStock" - 2 WHERE "Id" = 39;
UPDATE "ProductItems" SET "QtyInStock" = "QtyInStock" - 1 WHERE "Id" = 15;
UPDATE "ProductItems" SET "QtyInStock" = "QtyInStock" - 1 WHERE "Id" = 37;
UPDATE "ProductItems" SET "QtyInStock" = "QtyInStock" - 2 WHERE "Id" = 13;

-- Reviews, attached to the order lines that earned them
INSERT INTO "Reviews" ("Id","UserId","OrderedProductId","RatingValue","Comment") VALUES (1,1,1,5,'Bought four for everyday use. Two months in, no chips, and they stack without scratching.');
INSERT INTO "Reviews" ("Id","UserId","OrderedProductId","RatingValue","Comment") VALUES (2,3,2,4,'Lovely weight and the fringe has held up. Slightly warmer in tone than the photos.');
INSERT INTO "Reviews" ("Id","UserId","OrderedProductId","RatingValue","Comment") VALUES (3,4,6,5,'The piece I bought it for. Height is perfect for a mantel.');
INSERT INTO "Reviews" ("Id","UserId","OrderedProductId","RatingValue","Comment") VALUES (4,4,7,5,'Soft, warm, and the overcheck is subtle in person.');
INSERT INTO "Reviews" ("Id","UserId","OrderedProductId","RatingValue","Comment") VALUES (5,4,8,4,'Small, as described. Holds water without a liner.');
INSERT INTO "Reviews" ("Id","UserId","OrderedProductId","RatingValue","Comment") VALUES (6,3,3,5,'Fits four cards plus a note without bulging. Leather has already darkened a little.');

-- Keep the identity sequences ahead of the rows inserted above
SELECT setval(pg_get_serial_sequence('"Countries"','Id'), COALESCE((SELECT MAX("Id") FROM "Countries"), 1));
SELECT setval(pg_get_serial_sequence('"ShippingMethods"','Id'), COALESCE((SELECT MAX("Id") FROM "ShippingMethods"), 1));
SELECT setval(pg_get_serial_sequence('"ProductCategories"','Id'), COALESCE((SELECT MAX("Id") FROM "ProductCategories"), 1));
SELECT setval(pg_get_serial_sequence('"Products"','Id'), COALESCE((SELECT MAX("Id") FROM "Products"), 1));
SELECT setval(pg_get_serial_sequence('"ProductItems"','Id'), COALESCE((SELECT MAX("Id") FROM "ProductItems"), 1));
SELECT setval(pg_get_serial_sequence('"Variations"','Id'), COALESCE((SELECT MAX("Id") FROM "Variations"), 1));
SELECT setval(pg_get_serial_sequence('"VariationOptions"','Id'), COALESCE((SELECT MAX("Id") FROM "VariationOptions"), 1));
SELECT setval(pg_get_serial_sequence('"Promotions"','Id'), COALESCE((SELECT MAX("Id") FROM "Promotions"), 1));
SELECT setval(pg_get_serial_sequence('"Users"','Id'), COALESCE((SELECT MAX("Id") FROM "Users"), 1));
SELECT setval(pg_get_serial_sequence('"Accounts"','Id'), COALESCE((SELECT MAX("Id") FROM "Accounts"), 1));
SELECT setval(pg_get_serial_sequence('"Addresses"','Id'), COALESCE((SELECT MAX("Id") FROM "Addresses"), 1));
SELECT setval(pg_get_serial_sequence('"PaymentMethods"','Id'), COALESCE((SELECT MAX("Id") FROM "PaymentMethods"), 1));
SELECT setval(pg_get_serial_sequence('"ShoppingCarts"','Id'), COALESCE((SELECT MAX("Id") FROM "ShoppingCarts"), 1));
SELECT setval(pg_get_serial_sequence('"Orders"','Id'), COALESCE((SELECT MAX("Id") FROM "Orders"), 1));
SELECT setval(pg_get_serial_sequence('"OrderLines"','Id'), COALESCE((SELECT MAX("Id") FROM "OrderLines"), 1));
SELECT setval(pg_get_serial_sequence('"Reviews"','Id'), COALESCE((SELECT MAX("Id") FROM "Reviews"), 1));

COMMIT;
