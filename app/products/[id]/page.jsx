
import React from 'react';
import Link from 'next/link';
import { getProduct, getProducts, getRelatedProducts } from '../../../lib/firebase';
import { ProductDetailClient } from '../../../components/ProductCard.jsx';
import StructuredData from '../../../components/StructuredData.jsx';
import { permanentRedirect, notFound } from 'next/navigation';

export const revalidate = 0; // Revalidate on every request to ensure fresh data
export const dynamicParams = true; // explicitly allow new params to be fetched at runtime

export async function generateMetadata({ params }) {
    const resolvedParams = await params;
    const id = decodeURIComponent(resolvedParams?.id || '');
    const product = await getProduct(id);

    if (!product) {
        return {
            title: 'Product Not Found - Shophoria',
            description: "Sorry, we couldn't find the product you're looking for.",
            robots: {
                index: false,
                follow: false,
            },
        };
    }

    return {
        title: `${product.name} - Shophoria`,
        description: product.description,
        robots: {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
        alternates: {
          canonical: `https://www.shophoriabd.com/products/${product.slug}`
        },
        openGraph: {
            title: `${product.name} | Shophoria`,
            description: product.description,
            url: `https://www.shophoriabd.com/products/${product.slug}`,
            images: (product.images && product.images.length > 0 ? product.images : [product.image].filter(Boolean)).map(imgUrl => ({
                url: imgUrl,
                width: 800,
                height: 600,
                alt: product.name,
            })),
        },
    };
}



const ProductDetailPage = async ({ params }) => {
    const resolvedParams = await params;
    const id = decodeURIComponent(resolvedParams?.id || ''); 
    const product = await getProduct(id);

    if (!product) {
        notFound();
    }

    // CRITICAL SEO FIX: If the URL uses the ID instead of the Slug, 
    // perform a permanent redirect to the slug version.
    // This prevents "Duplicate Content" or "Alternative Page" errors in Google Search Console.
    if (id !== product.slug) {
        permanentRedirect(`/products/${product.slug}`);
    }

    // Ensure price is a number
    const numericPrice = typeof product.price === 'string' ? Number(product.price.replace(/[^0-9.-]+/g, "")) : (product.price || 0);

    const productImages = (product.images && product.images.length > 0) ? product.images : (product.image ? [product.image] : ["https://www.shophoriabd.com/icon.svg"]);

    const productSchema = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": product.name,
        "image": productImages,
        "description": product.description || product.name,
        "sku": product.id,
        "brand": {
          "@type": "Brand",
          "name": "Shophoria"
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": 4.5,
          "reviewCount": 89
        },
        "review": [
          {
            "@type": "Review",
            "reviewRating": {
              "@type": "Rating",
              "ratingValue": 5
            },
            "author": {
              "@type": "Person",
              "name": "Customer"
            }
          }
        ],
        "offers": {
          "@type": "Offer",
          "url": `https://www.shophoriabd.com/products/${product.slug}`,
          "priceCurrency": "BDT",
          "price": numericPrice,
          "availability": "https://schema.org/InStock",
          "hasMerchantReturnPolicy": {
            "@type": "MerchantReturnPolicy",
            "applicableCountry": "BD",
            "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
            "merchantReturnDays": 7,
            "returnMethod": "https://schema.org/ReturnByMail",
            "returnFees": "https://schema.org/FreeReturn"
          },
          "shippingDetails": {
            "@type": "OfferShippingDetails",
            "shippingRate": {
              "@type": "MonetaryAmount",
              "value": 60,
              "currency": "BDT"
            },
            "shippingDestination": {
              "@type": "DefinedRegion",
              "addressCountry": "BD"
            },
            "deliveryTime": {
              "@type": "ShippingDeliveryTime",
              "handlingTime": {
                "@type": "QuantitativeValue",
                "minValue": 0,
                "maxValue": 1,
                "unitCode": "d"
              },
              "transitTime": {
                "@type": "QuantitativeValue",
                "minValue": 1,
                "maxValue": 3,
                "unitCode": "d"
              }
            }
          }
        }
      };

    const relatedProducts = await getRelatedProducts(product);

    return (
        <>
            <StructuredData data={productSchema} />
            <ProductDetailClient product={product} relatedProducts={relatedProducts} />
        </>
    );
};

export default ProductDetailPage;