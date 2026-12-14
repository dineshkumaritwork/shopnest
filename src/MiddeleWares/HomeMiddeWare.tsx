import React from "react";
import axios from "axios";
import { CategoryItemParams, ProductListParams } from "../TypesCheck/HomeProps";
import { API_BASE_URL, normalizeImageList } from "../config/api";

interface ICatProps {
    setGetCategory: React.Dispatch<React.SetStateAction<CategoryItemParams[]>>;
}

interface IProdByCatProps {
    catID: string;
    setGetProductsByCatID: React.Dispatch<React.SetStateAction<ProductListParams[]>>;
}

interface ITrendingProps {
    setTrendingProducts: React.Dispatch<React.SetStateAction<ProductListParams[]>>;
}

interface IAllProductsProps {
    setAllProducts: React.Dispatch<React.SetStateAction<ProductListParams[]>>;
}

const normalizeProduct = (item: ProductListParams): ProductListParams => ({
    ...item,
    images: normalizeImageList(item.images),
});

const normalizeCategory = (item: CategoryItemParams): CategoryItemParams => ({
    ...item,
    images: normalizeImageList(item.images),
});

export const fetchCategories = async ({ setGetCategory }: ICatProps): Promise<CategoryItemParams[]> => {
    try {
        const response = await axios.get<CategoryItemParams[]>(
            `${API_BASE_URL}/category/getAllCategories`
        );
        if (Array.isArray(response.data)) {
            const fixedData = response.data.map(normalizeCategory);
            setGetCategory(fixedData);
            return fixedData;
        }
        setGetCategory([]);
        return [];
    } catch (error) {
        console.warn("fetchCategories error:", error);
        setGetCategory([]);
        return [];
    }
};

export const fetchAllProducts = async ({ setAllProducts }: IAllProductsProps): Promise<ProductListParams[]> => {
    try {
        const response = await axios.get<ProductListParams[]>(
            `${API_BASE_URL}/product/getAllProducts`
        );
        if (Array.isArray(response.data)) {
            const fixedData = response.data.map(normalizeProduct);
            setAllProducts(fixedData);
            return fixedData;
        }
        setAllProducts([]);
        return [];
    } catch (error) {
        console.warn("fetchAllProducts error:", error);
        setAllProducts([]);
        return [];
    }
};

export const fetchProductsByCatID = async ({
    setGetProductsByCatID,
    catID,
}: IProdByCatProps): Promise<ProductListParams[]> => {
    try {
        const url =
            catID === "ALL"
                ? `${API_BASE_URL}/product/getAllProducts`
                : `${API_BASE_URL}/product/getProductByCatID/${catID}`;
        const response = await axios.get<ProductListParams[]>(url);

        if (Array.isArray(response.data)) {
            const fixedData = response.data.map(normalizeProduct);
            setGetProductsByCatID(fixedData);
            return fixedData;
        }
        setGetProductsByCatID([]);
        return [];
    } catch (error) {
        console.warn("fetchProductsByCatID error:", error);
        setGetProductsByCatID([]);
        return [];
    }
};

export const fetchTrendingProducts = async ({
    setTrendingProducts,
}: ITrendingProps): Promise<ProductListParams[]> => {
    try {
        const response = await axios.get<ProductListParams[]>(
            `${API_BASE_URL}/product/getFeaturedProducts`
        );
        if (Array.isArray(response.data)) {
            const fixedData = response.data.map(normalizeProduct);
            setTrendingProducts(fixedData);
            return fixedData;
        }
        setTrendingProducts([]);
        return [];
    } catch (error) {
        console.warn("fetchTrendingProducts error:", error);
        setTrendingProducts([]);
        return [];
    }
};

export const searchProductsByName = async ({
    name,
    setSearchResults,
}: {
    name: string;
    setSearchResults: React.Dispatch<React.SetStateAction<ProductListParams[]>>;
}): Promise<ProductListParams[]> => {
    const trimmed = name.trim();
    if (!trimmed) {
        setSearchResults([]);
        return [];
    }
    try {
        const response = await axios.get<ProductListParams[]>(
            `${API_BASE_URL}/product/searchProductsByName`,
            { params: { name: trimmed } }
        );
        const data = Array.isArray(response.data)
            ? response.data.map(normalizeProduct)
            : [];
        setSearchResults(data);
        return data;
    } catch {
        setSearchResults([]);
        return [];
    }
};
