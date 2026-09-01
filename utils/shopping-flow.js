// Flujo compartido: buscar un producto por PLU y agregarlo al carrito, resolviendo
// el bottom sheet de color/talla cuando aplica (solo moda). Usado por los specs de
// sub-flujo del carrito (mini carrito, obsequio, cupón) para llegar a su propio
// estado sin depender de otros tests.
async function addProductByPlu(plu, { homePage, searchResultsPage, productDetailPage, variantSelector, miniCart }) {
  await homePage.tapSearchBar();
  await searchResultsPage.searchByTerm(plu);
  await searchResultsPage.selectFirstResult();
  await productDetailPage.waitForScreen();
  await productDetailPage.clickAgregar();

  const opensVariantSheet = await variantSelector.isOpen();
  if (opensVariantSheet) {
    const colors = await variantSelector.getAvailableColors();
    const sizes = await variantSelector.getAvailableSizes();
    if (colors.length) await variantSelector.selectColor(colors[0]);
    if (sizes.length) await variantSelector.selectSize(sizes[0]);
    await variantSelector.confirmSelection();
  }

  await miniCart.waitForOpen();
}

module.exports = { addProductByPlu };
