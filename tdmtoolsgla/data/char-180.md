# Kế hoạch Build Đồ Level 180 (PlayerinVN)

- **Level nhân vật:** `180` (Đeo tối đa Level `196`)
- **Chỉ số gốc giả định (Basic):** `900` | **Trần tối đa (Max):** `1530`
- **Ngưỡng trần chiến đấu Level 180:**
  - **Critical (50%):** `817`
  - **Block (50%):** `981`
  - **Resilience (25%):** `324`

---

## 1. Bộ đồ gốc (từ `data/char.html` — quy đổi khi lên Level 180)

| Slot | Tên trang bị (100% Cond) | Level | Enchant |
| :--- | :--- | :---: | :--- |
| **Weapon** | `Nicodemus' Short dagger of Assassination` *(Đỏ)* | 181 | `+52 Damage` |
| **Shield** | `Aulus' Planks of the Inferno` *(Đỏ)* | 179 | `+426 Armour` |
| **Chest** | `Lucius Leather armour of Fortune` *(Đỏ)* | 183 | `+535 Armour` |
| **Helmet** | `Lucius Iron cap of Fortune` *(Đỏ)* | 183 | `+450 Armour` |
| **Gloves** | `Lucius Leather gloves of Fortune` *(Đỏ)* | 183 | `+453 Armour` |
| **Shoes** | `Aulus' Sandals of the Inferno` *(Đỏ)* | 179 | `+413 Armour` |
| **Ring 1** | `Sebastianus' Golden ring of Delicacy` *(Cam)* | 125 | `+18 Intelligence` |
| **Ring 2** | `Sebastianus' Golden ring of Earth` *(Cam)* | 152 | `+28 Intelligence` |
| **Amulet** | `Sebastianus' Gold symbol of Delicacy` *(Cam)* | 125 | `+16 Agility` |

### Tổng chỉ số Bộ đồ gốc
- **Damage:** `1015 - 1131`
- **Armour:** `42,369`
- **Life Points:** `44,614`
- **Critical:** `668 / 817` (**41%** — thiếu `149`)
- **Block:** `969 / 981` (**49%** — thiếu `12`)
- **Resilience:** `243 / 324` (**19%** — thiếu `81`)
- **6 Chỉ số:**
  - `Strength`: `1530 / 1530` (dư `+1160`)
  - `Dexterity`: `1530 / 1530` (dư `+1030`)
  - `Agility`: `1530 / 1530` (dư `+1231`)
  - `Constitution`: `1530 / 1530` (dư `+86`)
  - `Charisma`: `1530 / 1530` (dư `+669`)
  - `Intelligence`: `1474 / 1530` (**thiếu `-56`**)

---

## 2. Phương án 1 — Bộ dự kiến ban đầu

| Slot | Tên trang bị (Đỏ - Q4, 100% Cond) | Level | Enchant |
| :--- | :--- | :---: | :--- |
| **Weapon** | **`Claudius' Broad sword of Assassination`** | **196** | `+63 Damage` |
| **Shield** | **`Claudius' Wooden shield of Delicacy`** | **196** | `+630 Armour` |
| **Chest** | **`Claudius' Leather armour of Pandemic`** | **196** | `+630 Armour` |
| **Helmet** | **`Lucius Brass centurio of Fortune`** | **192** | `+630 Armour` |
| **Gloves** | **`Lucius Plate gauntlets of Fortune`** | **191** | `+630 Armour` |
| **Shoes** | **`Saturninus Copper bandages of Eradication`** | **196** | `+630 Armour` |
| **Ring 1** | **`Claudius' Blue ring of Emasculation`** | **190** | — |
| **Ring 2** | **`Lucius Blue ring of Fortune`** | **183** | — |
| **Amulet** | **`Lucius Gold symbol of Fortune`** | **183** | — |

### Tổng chỉ số Phương án 1
- **Damage:** `1154 - 1274`
- **Armour:** `49,012`
- **Life Points:** `44,374`
- **Critical:** `767 / 817` (**47%** — thiếu `50`)
- **Block:** `1011 / 981` (**50% MAX**)
- **Resilience:** `355 / 324` (**25% MAX**)
- **6 Chỉ số:**
  - `Strength`: `1530 / 1530` (dư `+2664`)
  - `Dexterity`: `1530 / 1530` (dư `+694`)
  - `Agility`: `1530 / 1530` (dư `+80`)
  - `Constitution`: `1530 / 1530` (dư `+92`)
  - `Charisma`: `1530 / 1530` (dư `+866`)
  - `Intelligence`: `1362 / 1530` (**thiếu `-168`**)

---

## 3. Phương án 2 — Cân bằng & Max toàn bộ *(so với Bộ gốc: giữ Helmet/Gloves `Lucius`, nâng 7 slot còn lại)*

| Slot | Tên trang bị (Đỏ - Q4, 100% Cond) | Level | Enchant |
| :--- | :--- | :---: | :--- |
| **Weapon** | **`Claudius' Broad sword of Assassination`** | **196** | `+63 Damage` |
| **Shield** | **`Claudius' Wooden shield of Delicacy`** | **196** | `+630 Armour` |
| **Chest** | **`Claudius' Leather armour of Pandemic`** | **196** | `+630 Armour` |
| **Helmet** | **`Lucius Brass centurio of Fortune`** | **192** | `+630 Armour` |
| **Gloves** | **`Lucius Plate gauntlets of Fortune`** | **191** | `+630 Armour` |
| **Shoes** | **`Saturninus Copper bandages of Eradication`** | **196** | `+630 Armour` |
| **Ring 1** | **`Mycandrilles' Blue ring of Wings`** | **162** | — |
| **Ring 2** | **`Lucius Blue ring of Fortune`** | **183** | — |
| **Amulet** | **`Lucius Gold symbol of Fortune`** | **183** | — |

### Tổng chỉ số Phương án 2
- **Damage:** `1091 - 1211`
- **Armour:** `47,344`
- **Life Points:** `45,310`
- **Critical:** `819 / 817` (**50% MAX**)
- **Block:** `1011 / 981` (**50% MAX**)
- **Resilience:** `355 / 324` (**25% MAX**)
- **6 Chỉ số:**
  - `Strength`: `1530 / 1530` (dư `+2628`)
  - `Dexterity`: `1530 / 1530` (dư `+790`)
  - `Agility`: `1530 / 1530` (dư `+420`)
  - `Constitution`: `1530 / 1530` (dư `+192`)
  - `Charisma`: `1530 / 1530` (dư `+1082`)
  - `Intelligence`: `1530 / 1530` (dư `+114`)

---

## 4. Phương án 3 — Dư Crit & Int rộng nhất *(so với Bộ gốc: giữ Helmet/Gloves `Lucius`, nâng 7 slot còn lại)*

| Slot | Tên trang bị (Đỏ - Q4, 100% Cond) | Level | Enchant |
| :--- | :--- | :---: | :--- |
| **Weapon** | **`Claudius' Broad sword of Assassination`** | **196** | `+63 Damage` |
| **Shield** | **`Claudius' Wooden shield of Delicacy`** | **196** | `+630 Armour` |
| **Chest** | **`Claudius' Leather armour of Pandemic`** | **196** | `+630 Armour` |
| **Helmet** | **`Lucius Brass centurio of Fortune`** | **192** | `+630 Armour` |
| **Gloves** | **`Lucius Plate gauntlets of Fortune`** | **191** | `+630 Armour` |
| **Shoes** | **`Varus' Copper bandages of Death`** | **194** | `+630 Armour` |
| **Ring 1** | **`Mycandrilles' Blue ring of the Inferno`** | **163** | — |
| **Ring 2** | **`Lucius Blue ring of Fortune`** | **183** | — |
| **Amulet** | **`Lucius Gold symbol of Fortune`** | **183** | — |

### Tổng chỉ số Phương án 3
- **Damage:** `1095 - 1215`
- **Armour:** `45,640` *(nếu tính cả `+630 Armour` enchant ở Giày)*
- **Life Points:** `44,998`
- **Critical:** `867 / 817` (**50% MAX**)
- **Block:** `991 / 981` (**50% MAX**)
- **Resilience:** `333 / 324` (**25% MAX**)
- **6 Chỉ số:**
  - `Strength`: `1530 / 1530` (dư `+1776`)
  - `Dexterity`: `1530 / 1530` (dư `+790`)
  - `Agility`: `1530 / 1530` (dư `+294`)
  - `Constitution`: `1530 / 1530` (dư `+88`)
  - `Charisma`: `1530 / 1530` (dư `+1758`)
  - `Intelligence`: `1530 / 1530` (dư `+464`)

---

## 5. Phương án 4 — Khi ăn Buff Dex & Agi lên `1980` *(MAX cả `Dex 1980` + `Agi 1980`, Giáp dày, Dame to)*

| Slot | Tên trang bị (Đỏ - Q4, 100% Cond) | Level | Enchant |
| :--- | :--- | :---: | :--- |
| **Weapon** | **`Claudius' Broad sword of Assassination`** | **196** | `+63 Damage` |
| **Shield** | **`Claudius' Wooden shield of Delicacy`** | **196** | `+630 Armour` |
| **Chest** | **`Claudius' Leather armour of Pandemic`** | **196** | `+630 Armour` |
| **Helmet** | **`Lucius Brass centurio of Fortune`** | **192** | `+630 Armour` |
| **Gloves** | **`Lucius Plate gauntlets of Fortune`** | **191** | `+630 Armour` |
| **Shoes** | **`Saturninus Copper bandages of Eradication`** | **196** | `+630 Armour` |
| **Ring 1** | **`Galerius' Blue ring of Spiritual Superiority`** | **194** | — |
| **Ring 2** | **`Lucius Blue ring of Fortune`** | **183** | — |
| **Amulet** | **`Lucius Gold symbol of Fortune`** | **183** | — |

### Tổng chỉ số Phương án 4 *(với trần `Dex = 1980`, `Agi = 1980`)*
- **Damage:** `1127 - 1247`
- **Armour:** `47,376`
- **Life Points:** `43,438`
- **Critical:** `824 / 817` (**50% MAX**)
- **Block:** `1011 / 981` (**50% MAX**)
- **Resilience:** `400 / 324` (**25% MAX**)
- **6 Chỉ số:**
  - `Strength`: `1530 / 1530` (dư `+2664`)
  - `Dexterity`: `1980 / 1980` (dư `+1124`)
  - `Agility`: `1980 / 1980` (dư `+150`)
  - `Constitution`: `1530 / 1530` (dư `+92`)
  - `Charisma`: `1530 / 1530` (dư `+866`)
  - `Intelligence`: `1530 / 1530` (dư `+114`)
