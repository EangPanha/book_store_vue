<template>
    <div class="home-page">
        <AppHeader />

        <main class="main-content">
            <div class="container">
                <ProductCarousel :title="$t('home.bestSelling')" :products="bestSelling"
                    @item-click="openProductModal" />
                <ProductCarousel :title="$t('home.personalCare')" :products="personalCare"
                    @item-click="openProductModal" />
                <ProductCarousel :title="$t('home.trending')" :products="trending" @item-click="openProductModal" />
                <ProductCarousel :title="$t('home.classics')" :products="classics" @item-click="openProductModal" />
                <ProductCarousel :title="$t('home.children')" :products="children" @item-click="openProductModal" />
            </div>
        </main>

        <ProductQuickView :isOpen="showModal" :product="selectedProduct" @close="showModal = false" />

        <AppFooter />
    </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import AppHeader from '../components/AppHeader.vue';
import AppFooter from '../components/AppFooter.vue';
import ProductCarousel from '../components/ProductCarousel.vue';
import ProductQuickView from '../components/ProductQuickView.vue';
import store from '../store/index.js';
import fallbackProducts from '../data/fallback-products.js';
import { sortByRating, sortByDate, filterByKeywords, fillWithFallback, resolveProductsSource } from '../utils/productUtils.js';

const showModal = ref(false);
const selectedProduct = ref(null);

const openProductModal = (product) => {
    selectedProduct.value = product;
    showModal.value = true;
};

const allProducts = computed(() => {
    return resolveProductsSource(store.state, fallbackProducts);
});

const bestSelling = computed(() => {
    return fillWithFallback(sortByRating(allProducts.value), allProducts.value, 8);
});

const personalCare = computed(() => {
    const matches = filterByKeywords(allProducts.value, [
        'care', 'health', 'balm', 'shampoo', 'wash', 'oil', 'toner', 'lotion'
    ]);
    return fillWithFallback(matches, allProducts.value, 7);
});

const trending = computed(() => {
    return fillWithFallback(sortByDate(allProducts.value), allProducts.value, 7);
});

const classics = computed(() => {
    const matches = filterByKeywords(allProducts.value, [
        'classic', 'literature', 'fiction', 'history', 'culture'
    ]);
    return fillWithFallback(matches, allProducts.value, 7);
});

const children = computed(() => {
    const matches = filterByKeywords(allProducts.value, [
        'child', 'kids', 'family', 'harry', 'hobbit', 'matilda'
    ]);
    return fillWithFallback(matches, allProducts.value, 7);
});
</script>

<style scoped>
.home-page {
    background-color: #f4f6f8;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
}

.main-content {
    flex: 1;
    padding: 30px 0;
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 15px;
}
</style>
