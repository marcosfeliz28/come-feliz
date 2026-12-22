# C09 · Propuesta de división de componentes grandes (solo propuesta)

Borrador de Nemotron (Ultra), revisado por Claude: comprobó 5 citas de nombre y línea y existen. No incluye parche `.diff`: dividir estos archivos cambia muchos imports y debe hacerse con su propia corrida de tsc y jest. `settings.tsx` y `today.tsx` tienen un solo componente; su división por secciones queda sin detallar.

### src/components/ui.tsx (991 líneas)
**ui/layout.tsx**  
- Screen (64)  
- Columns (89)  
- Card (111)  
- LeadCell (141)  
- DecorImage (161)  
- Divider (802)  
- LeadCellContext (137)  
- LEAD_CELL (138)  
- DenseContext (52)  
- SWITCH_HIT_SLOP (45)  
- SWITCH_THUMB (46)  

**ui/typography.tsx**  
- Title (174)  
- Body (179)  
- Small (203)  
- PageHeader (213)  
- SectionTitle (237)  
- SubHeading (253)  
- WordFitText (412)  
- WORD_FIT_MIN_SIZE (442)  

**ui/buttons.tsx**  
- Button (279)  
- IconButton (345)  
- Chip (742)  
- Badge (807)  
- Avatar (938)  
- StatusPill (961)  
- NO_WEB_OUTLINE (388)  

**ui/forms.tsx**  
- Field (444)  
- Segmented (500)  
- OptionCard (574)  
- ListRow (625)  
- SwitchRow (693)  
- EmptyState (818)  
- ErrorNote (869)  
- InfoNote (889)  
- Loading (984)  

---

### src/app/guide.tsx (924 líneas)
**guide/GuideScreen.tsx**  
- GuideScreen (96)  
- MACROS_KV (78)  
- PORTION_LABELS (80)  
- MEAL_ICONS (83)  

**guide/components.tsx**  
- MealCard (608)  
- prescription (638)  
- ExerciseCard (644)  
- TotalsLine (554)  
- ErrorLine (565)  
- Legend (574)  
- NavButton (583)  
- zero (551)  
- add (552)  

**guide/feedback.tsx**  
- RestTimer (782)  
- SummaryCard (858)  

---

### src/app/add.tsx (825 líneas)
**add/AddScreen.tsx**  
- AddScreen (73)  
- keyExtractor (52)  
- foodRows (54)  
- NARROW_MAX (58)  
- CHIP_OBJECT (60)  
- CHIP_BASIS (69)  
- FAVORITES_GLYPH (73)  

**add/list.tsx**  
- FoodListRow (610)  
- DayTotalLine (640)  

**add/oneTap.tsx**  
- OneTapRow (678)  
- OneTapChip (773)  
- SectionLabel (818)  

---

### src/app/(tabs)/settings.tsx (774 líneas)
**settings/SettingsScreen.tsx**  
- SettingsScreen (47)  

*Nota: un solo componente exportado; dividir por secciones internas (perfil, notificaciones, datos, etc.) en archivos locales.*

---

### src/app/food.tsx (674 líneas)
**food/FoodScreen.tsx**  
- FoodScreen (50)  

**food/components.tsx**  
- Macro (550)  
- SourcePanel (574)  
- PortionForm (610)  

---

### src/app/(tabs)/today.tsx (655 líneas)
**today/TodayScreen.tsx**  
- TodayScreen (76)  

*Nota: un solo componente exportado; dividir por tarjetas (agua, movimiento, comidas, resumen) en archivos locales.*

---

### src/components/hoyEditorial.tsx (617 líneas)
**hoy/water.tsx**  
- WaterCard (151)  
- WaterScaleLabels (272)  
- GLASS_ML (27)  
- MAX_WATER_ML (28)  
- WATER_GLASS (30)  
- GLASS (143)  

**hoy/movement.tsx**  
- MoveRoutineCard (66)  
- MovementPhoto (303)  
- MovementCard (312)  

**hoy/nutrition.tsx**  
- MealPhotoCard (357)  
- BalanceCard (436)  
- NutritionCard (484)  
- TodayPlanCard (536)  
- WholeWordLabel (412)  

**hoy/hero.tsx**  
- TextScrim (43)  
- HoyHeroLight (99)  
- SCRIM_COLOR (33)  
- TEXT_SCRIM_ALPHA (40)  
- TEXT_SCRIM_RISE (42)
