# Aura Fashion: System & Module Documentation

This document provides a comprehensive breakdown of the **Aura Fashion** project (Backend Service and Admin Panel). It details the system architecture, module interactions, database fields, and admin functionalities.

---

## 1. System Overview & Architecture

Aura Fashion is built using a modern decoupled architecture:
* **Backend (`fashion_be`)**: Built with Node.js, Express, and Mongoose (MongoDB). It implements modular architecture (each feature area is grouped into its own module folder containing models, controllers, services, repositories, validators, and routes).
* **Admin Frontend (`fashion_admin`)**: Built with React, Vite, and Lucide Icons. It communicates with the backend via RESTful APIs defined in `api.js` using JSON Web Tokens (JWT) for authentication.

---

## 2. Authentication & User Module

* **Backend Module**: `src/modules/auth`
* **Frontend View**: `Login.jsx` (Handles user login / session initialization)

### Database Schema: User (`User.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | `String` | Full name of the user. Required. |
| `email` | `String` | Unique email address. Used as login username. Required. |
| `password` | `String` | Hashed password. Automatic hashing on pre-save hook. Required. |
| `role` | `String` | User role: `super_admin` or `admin`. Defaults to `admin`. |
| `status` | `String` | Status of the user account: `active` or `inactive`. Defaults to `active`. |

### Actions & Capabilities
* **Login**: Validates user credentials, verifies status, and signs a JWT token returned to the client.
* **Token Verification**: Protects backend routes using a `protect` middleware to ensure the user is authenticated.
* **Role Restriction**: Restricts specific administrative functions to `super_admin` roles via the `restrictTo` middleware.

---

## 3. Product Catalog & Variant Module

* **Backend Module**: `src/modules/product`
* **Frontend View**: [Products.jsx](file:///d:/fashion/fashion_admin/src/views/Products.jsx)

### Database Schema: Product (`Product.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | `String` | Product title (e.g. Cashmere Trench Coat). Required, max 200 chars. |
| `slug` | `String` | URL slug. Generated automatically from name. Unique & indexed. |
| `sku` | `String` | Base Stock Keeping Unit. Unique & indexed. |
| `brand` | `ObjectId` | Reference to Brand model. Required. |
| `category` | `ObjectId` | Reference to Category model. Required. |
| `subcategory` | `ObjectId` | Reference to Subcategory model. Required. |
| `collectionRef`| `ObjectId` | Reference to Collection model. Optional (default `null`). |
| `description` | `String` | Product description. Required. |
| `shortDescription`| `String` | Short summary. Max 300 characters. |
| `highlights` | `[String]` | Bullets emphasizing highlights. |
| `specifications`| `Map (String)`| Custom key-value pairs (e.g. Lining: Silk). |
| `materials` | `String` | Fabrics used (e.g. 90% Wool, 10% Cashmere). |
| `careInstructions`| `String`| Dry cleaning/washing guidelines. |
| `price` | `Number` | Base price displayed as default. Default: 350. |
| `status` | `String` | Catalog status: `Draft`, `Active`, `Scheduled`, `Inactive`. Default: `Draft`. |
| `images` | `[String]` | Array of showcase product image URLs. Required (min 1). |
| `isDeleted` | `Boolean` | Soft delete flag. Default: `false`. |

### Database Schema: Product Variant (`ProductVariant.js`)
Each base product can have multiple variants based on size and color.
| Field | Type | Description |
| :--- | :--- | :--- |
| `product` | `ObjectId` | Reference to parent Product. Required & indexed. |
| `color` | `ObjectId` | Reference to Color master. Required. |
| `size` | `ObjectId` | Reference to Size master. Required. |
| `sku` | `String` | Unique variant SKU. Auto-generated pattern: `[ProductSKU]-[ColorHex]-[SizeName]`. |
| `prices` | `Object` | Object holding MRP, Selling Price, Cost Price, and standard GST%. |
| `stock` | `Number` | Quantity available in inventory. Default: 0. |
| `reservedStock`| `Number` | Quantity locked during checkout sessions. Default: 0. |
| `weight` | `Number` | Shipping weight in grams. Required. |
| `images` | `[String]` | Variant-specific image URLs. Required. |
| `status` | `String` | Variant availability: `Active` or `Inactive`. Default: `Active`. |

### Actions & Capabilities
* **Create Product**: Saves base product information. Status is initially forced to `Draft` on creation.
* **Manage Variants**: Staged in-memory for new products; created, updated, and deleted directly on the database for existing products.
* **Soft Delete**: Cascades deletions to all variant mappings.
* **Dynamic Attributes Engine**: Maps Category-based custom attributes (e.g. Transparency, Stretch) during creation/edit.

---

## 4. Masters Module

* **Backend Module**: `src/modules/master`
* **Frontend View**: `Masters.jsx` (Centralized table interface for managing catalogs)

### Models Configured
1. **Brand**: Name, Slug, Description, Logo URL, Status, and deletion flags.
2. **Category**: Name, Slug, Description, Image, Status.
3. **Subcategory**: category (ObjectId ref), Name, Slug, Description.
4. **Color**: Name, hex code value, and colorFamily lookup reference.
5. **Size**: Name, clothing/shoe size type, and display sortOrder.
6. **Tax**: Standard taxes applied during checkouts.
7. **ShippingZone & ShippingMethod**: Specifies shipping costs by country/region.

---

## 5. Orders Module

* **Backend Module**: `src/modules/order`
* **Frontend View**: `Orders.jsx`

### Database Schema: Order (`Order.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `orderNumber` | `String` | Human-readable unique ID (e.g. AURA-20260715-X19). |
| `customer` | `ObjectId` | Reference to Customer model. |
| `items` | `Array` | List of items: variant, quantity, unit sellingPrice, costPrice, tax paid. |
| `billingAddress`| `Address` | Customer billing information. |
| `shippingAddress`| `Address` | Delivery coordinates. |
| `pricing` | `Object` | Details subtotal, discount, shippingFee, taxAmount, and net total. |
| `payment` | `Object` | Payment gateways status, transactionId, method, status (`Pending`, `Paid`, `Failed`, `Refunded`). |
| `status` | `String` | Order status tracking: `Placed`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`. |
| `tracking` | `Object` | Courier service name, active trackingNumber, and history timeline. |

### Actions & Capabilities
* **Status Workflows**: Update order status transitions (e.g. Confirmed -> Shipped) with tracking IDs.
* **Logistics updates**: Admin adds courier details and updates shipping timelines.

---

## 6. Review & Rating Module

* **Backend Module**: `src/modules/review`
* **Frontend View**: `Reviews.jsx`

### Database Schema: Review (`Review.js`)
| Field | Type | Description |
| :--- | :--- | :--- |
| `product` | `ObjectId` | Reference to reviewed Product. |
| `customer` | `ObjectId` | Reference to reviewed Customer. |
| `rating` | `Number` | Stars rating (1 to 5). |
| `title` | `String` | Review header title. |
| `comment` | `String` | Customer feedback. |
| `images` | `[String]` | Photos uploaded by client. |
| `status` | `String` | Moderation: `Pending`, `Approved`, `Rejected`. Default: `Pending`. |
| `adminReply` | `String` | Official store comment reply text. |

### Actions & Capabilities
* **Moderation**: Approve or reject reviews. Only approved reviews appear on public pages.
* **Replies**: Admins can submit responses to user reviews directly.

---

## 7. Customer & Cart Module

* **Backend Module**: `src/modules/customer`
* **Frontend View**: `Customers.jsx`

### Database Schema: Customer (`Customer.js` & `Cart.js`)
* **Customer**: Stores customer records, passwords, addresses, phone numbers, and blocking status.
* **Cart**: Active shopping bag items referencing variant IDs, quantities, and checkout reservation locks.

### Actions & Capabilities
* **Block/Unblock Customer**: Toggle active login capabilities to prevent fraud.

---

## 8. CMS Module

* **Backend Module**: `src/modules/cms`
* **Frontend View**: `CMS.jsx`

### Submodels (`CMSModels.js`)
1. **HomepageSection**: Configures home layout dynamically (Hero banners, Carousel grids, collections).
2. **Banner**: Slider banners with custom imagery and redirect buttons.
3. **FAQ**: Store FAQs (Frequently Asked Questions).
4. **Page**: Custom text pages (e.g. Terms of Service, Privacy Policy).

---

## 9. Marketing & Campaigns Module

* **Backend Module**: `src/modules/marketing`
* **Frontend View**: `Marketing.jsx`

### Database Schema: Campaign (`Campaign.js`)
- Configures promo popups, exit-intent prompts, or header banners.
- Includes scheduling, impression counters, click rates, and revenue generation values.

---

## 10. Traffic & Analytics Module

* **Backend Module**: `src/modules/traffic`
* **Frontend View**: `Traffic.jsx`

### Database Schema: Traffic (`Traffic.js`)
- Logs page view path, user IP addresses, location (Country, Region, City), device (Desktop/Mobile), and referrer URLs.
- Aggregates daily analytics to display visitor maps, bounce rates, and traffic trends.
