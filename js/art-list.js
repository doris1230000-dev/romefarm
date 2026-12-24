/* 正式圖：放在 assets/art/，左邊是檔名（不含 .png），右邊是遊戲裡的寬度（64 = 一格） */
window.ART_FILES = {
  b_house: 300, b_school: 330, b_smith: 320, b_shop: 330, b_flower: 290, b_magic: 290, b_clinic: 290, b_barn: 290, b_stall: 232, o_altar: 112, o_stump: 88, o_rock: 80, o_stove: 92, o_box: 84, o_board: 116,
  por_liv: 100, por_vera: 100, por_ceres: 100, por_dune: 100, por_leon: 100, por_hero: 100, face_leon: 64, it_wheat: 42, it_tomato: 42, por_popo: 100, face_dune: 64, dish_soup: 42, dish_pancake: 42, it_wood: 42, it_ore: 42, face_liv: 64, face_vera: 64, face_ceres: 64,
  dish_bakedpotato: 42, dish_fish: 42, dish_tomatoegg: 42, it_trout: 42, it_carp: 42, it_rainbow: 42, it_mushroom: 42, it_herb: 42, gear_bow: 42, gear_staff: 42, gear_mace: 42,
};
['potato', 'wheat', 'tomato', 'berry'].forEach(k => ['sprout', 'grow', 'ripe'].forEach(s => ['', '_wet'].forEach(w => { window.ART_FILES[`crop_${k}_${s}${w}`] = 80; })));
