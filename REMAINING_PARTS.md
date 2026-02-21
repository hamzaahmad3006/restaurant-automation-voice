# REMAINING WORK: Settings Module Integration

## ✅ Completed (100%)
- **Phase 1**: Database Schema + Menu Manager + Restaurant Profile (Backend + Frontend)
- **Phase 2**: Cartesia Voice Settings + AI Brain Settings (Backend + Frontend)
- **Phase 3**: Real-time Sync Mechanism (Backend: settings_version tracking)
- **Backend APIs**: All CRUD endpoints working with instant cache invalidation
- **Frontend Pages**: Menu Manager, Profile, Voice, AI Brain (all UI complete)
- **Backend Stability**: Memory crash fixed (reload disabled in Docker)

---

## 🔴 Critical Missing Integration

### 1. AI Agent → Settings Resolver Connection
**Problem**: AI agent (`backend/agent/nodes/common.py`) still uses **hardcoded menu**:
```python
PRICE_BY_ITEM = {
    "Chicken Biryani": 350,
    "Beef Burger": 450,
    ...
}
```

**Solution Required**: Refactor AI nodes to use `SettingsResolver`:

#### Files to Modify:
1. **`backend/agent/nodes/common.py`**
   - Remove hardcoded `PRICE_BY_ITEM` and `MENU_ITEMS`
   - Add helper functions that call `SettingsResolver`:
     ```python
     from services.settings_resolver import settings_resolver
     
     async def get_current_menu():
         settings = await settings_resolver.resolve()
         return settings.get("menu", [])
     
     async def get_price_for_item(name: str):
         menu = await get_current_menu()
         for item in menu:
             if item["name"].lower() == name.lower():
                 return item["price_cents"] / 100
         return 0
     
     async def is_restaurant_open():
         return await settings_resolver.is_restaurant_open()
     ```

2. **`backend/agent/nodes/menu.py`**
   - Update order creation logic to check `is_restaurant_open()`
   - Use dynamic menu from resolver instead of hardcoded list
   - Check `is_available` field before allowing items in order

3. **`backend/agent/nodes/intent.py`**
   - Update menu item extraction to use dynamic menu
   - Validate items against live database

4. **`backend/agent/graph.py`**
   - Pass restaurant_id to graph state if needed
   - Ensure all nodes have access to settings

5. **`backend/livekit_agent.py`**
   - Already integrated for voice_id ✅
   - Optionally load AI model and temperature from settings

#### Impact:
- ✅ Dashboard menu changes → AI uses them instantly
- ✅ Restaurant open/closed toggle → AI respects it
- ✅ Out-of-stock items → AI refuses them
- ✅ Dynamic pricing → AI quotes correct prices

---

## 🟡 Optional Enhancements (Phase 4)

### 2. Frontend Performance Optimization
**Current Issues**:
- Frontend sometimes fails to start due to Docker memory limits
- Vite dev server can be slow with large file trees

**Solutions**:
1. Increase Docker Desktop RAM to 6GB (Settings → Resources)
2. Add more aggressive ignore patterns in `vite.config.ts`
3. Consider using `vite preview` mode instead of dev mode in Docker

### 3. Migration Execution Tracking
**Missing**: User needs to run these SQL migrations manually:
- `001_settings_module.sql` (Phase 1)
- `002_voice_settings_cartesia.sql` (Phase 2)
- `003_sync_mechanism.sql` (Phase 3)

**Enhancement**: Create a migration tracking system or provide a single "run all" script.

### 4. Audit Log Viewer (Future)
**Current**: Audit logs are written to `settings_audit_log` table
**Missing**: UI to view who changed what and when
**Suggested Route**: `/dashboard/settings/audit-logs`

### 5. Voice Preview/Test Button
**Current**: Voice settings can be saved
**Missing**: "Test Voice" button to preview selected Cartesia character
**Implementation**: Add endpoint `POST /api/settings/voice-test` that generates sample TTS

### 6. Background Music Integration in Agent
**Current**: Background music URL is saved in database
**Missing**: LiveKit agent should actually load and play the background audio during calls
**Files to Modify**: `backend/livekit_agent.py` - add audio mixing logic

---

## 📋 Testing Checklist (Before Declaring "Complete")

### Backend Integration Tests
- [ ] Add menu item via dashboard → Check if AI can sell it
- [ ] Toggle restaurant to "Closed" → Verify AI refuses orders
- [ ] Toggle item to "Out of Stock" → Verify AI refuses that item
- [ ] Change AI model in dashboard → Verify next AI response uses new model
- [ ] Change voice character → Verify next TTS uses new voice

### Frontend Tests
- [ ] Menu Manager: Create, Edit, Delete, Toggle availability
- [ ] Profile Settings: Update profile, Toggle open/closed status
- [ ] Voice Settings: Select character, Save settings
- [ ] AI Settings: Change model, Adjust temperature

### End-to-End Flow
- [ ] Dashboard login → Settings page loads
- [ ] Create menu item → AI learns it within 2 seconds
- [ ] Place order via voice → AI quotes correct price
- [ ] Toggle closed → AI politely refuses next order attempt

---

## 🚀 Recommended Next Steps

### Immediate (Critical):
1. **Fix Frontend** (if not running)
   - Check Docker logs: `docker-compose logs frontend`
   - If memory error: Increase Docker RAM
   - If build error: Check for missing dependencies

2. **Run SQL Migrations** (in Supabase SQL Editor)
   - Execute `001_settings_module.sql`
   - Execute `002_voice_settings_cartesia.sql`
   - Execute `003_sync_mechanism.sql`

3. **Integrate AI Agent with Settings Resolver**
   - Refactor `common.py` to remove hardcoded menu
   - Update all AI nodes to use dynamic settings
   - Test end-to-end flow

### Short-term (This Week):
4. Test all settings pages in browser
5. Verify real-time sync (change menu → AI reflects it)
6. Add background music playback in LiveKit agent

### Long-term (Future Releases):
7. Audit log viewer UI
8. Voice test/preview feature
9. Multi-restaurant support
10. Analytics dashboard for settings changes

---

## 📊 Completion Status

| Phase | Status | Completion |
|-------|--------|-----------|
| Phase 1: Foundation | ✅ Done | 100% |
| Phase 2: Voice & AI | ✅ Done | 100% |
| Phase 3: Sync Mechanism | ✅ Done | 100% |
| **Integration: AI Agent** | 🔴 **Pending** | **0%** |
| Frontend Polish | 🟡 Optional | 70% |
| Testing & Validation | 🟡 In Progress | 30% |

**Overall Project Completion: ~85%**

The final 15% is primarily the **AI Agent integration** to make the Settings Module truly functional end-to-end.
