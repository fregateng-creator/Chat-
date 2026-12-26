const Favorite = {
  toggle(id) {
    const items = Storage.getAll();
    const item = items.find(i => i.id === id);
    if (!item) return;
    item.favorite = !item.favorite;
    item.updatedAt = Date.now();
    Storage.saveAll(items);
  },
  // Urutkan: favorite di atas
  prioritize(items) {
    return [...items].sort((a, b) => {
      const aFav = a.favorite ? 1 : 0;
      const bFav = b.favorite ? 1 : 0;
      return bFav - aFav;
    });
  }
};