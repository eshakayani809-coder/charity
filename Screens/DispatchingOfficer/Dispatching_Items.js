import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    ScrollView,
    Image,
    Modal,
    StatusBar,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Feather';
import AsyncStorage from '@react-native-async-storage/async-storage';
import APIbase from '../../APIbase';
import QRCode from 'react-native-qrcode-svg';

const API_BASE = `${APIbase.BASE_URL}/api/`;

const categoryLabel = (c) =>
    ({ Male: 'Men', Female: 'Women', MaleChild: 'Kids', FemaleChild: 'Infant' }[c] || c);

const FILTER_OPTIONS = [
    { label: 'Category', key: 'category', opts: ['All', 'Men', 'Women', 'Kids', 'Infant'] },
    { label: 'Size', key: 'size', opts: ['All', 'XS', 'S', 'M', 'L', 'XL', 'XXL'] },
    { label: 'Season', key: 'season', opts: ['All', 'Summer', 'Winter', 'All-season'] },
];

// Helper to reliably extract the inventory ID safely despite case discrepancies
const getInventoryId = (item) => item?.InventoryId || item?.inventoryId || item?.InventoryItemId || 0;

// ─── Sub-components ──────────────────────────────────────────────────────────
const RequestedItemCard = ({ item }) => (
    <View style={styles.requestedCard}>
        <Text style={styles.requestedItemType}>{item.ItemType}</Text>
        <Text style={styles.requestedItemMeta}>
            {item.Category} • {item.Season} • {item.Age}
        </Text>
        <Text style={styles.requestedQty}>
            {item.Quantity}<Text style={styles.requestedQtyUnit}> qty</Text>
        </Text>
    </View>
);

const AttributeTag = ({ iconName, label }) => (
    <View style={styles.attrTag}>
        <Icon name={iconName} size={9} color="#6b7280" />
        <Text style={styles.attrTagText}>{label}</Text>
    </View>
);

const InventoryRow = ({ item, isSelected, onToggle, onPressQr }) => {
    const itemId = getInventoryId(item);
    return (
        <TouchableOpacity
            style={[styles.inventoryRow, isSelected && styles.inventoryRowSelected]}
            onPress={() => onToggle(itemId)}
            activeOpacity={0.75}
        >
            <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                {isSelected && <Icon name="check" size={11} color="#fff" />}
            </View>

            <View style={styles.itemImageBox}>
                {item.ItemImage ? (
                    <Image
                        source={{ uri: `${API_BASE}${item.ItemImage}` }}
                        style={styles.itemImage}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={styles.itemImagePlaceholder}>
                        <Icon name="image" size={14} color="#d1d5db" />
                    </View>
                )}
            </View>

            <View style={styles.itemInfo}>
                <Text style={styles.itemType} numberOfLines={1}>{item.ItemType}</Text>
                <Text style={styles.itemId}>Inventory #<Text style={{fontWeight:'900', color:'#374151'}}>{itemId}</Text></Text>
                {item.workerId ? (
                    <View style={styles.workerBadge}>
                        <Icon name="user-check" size={9} color="#6366f1" />
                        <Text style={styles.workerBadgeText}>Categorized by Worker #{item.workerId}</Text>
                    </View>
                ) : null}
                {item.DispatchingWorkerId ? (
                    <View style={[styles.workerBadge, {backgroundColor:'#ecfdf5'}]}>
                        <Icon name="send" size={9} color="#059669" />
                        <Text style={[styles.workerBadgeText, {color:'#059669'}]}>Dispatched by Officer #{item.DispatchingWorkerId}</Text>
                    </View>
                ) : null}
                <View style={styles.attrRow}>
                    <AttributeTag iconName="user" label={categoryLabel(item.Category)} />
                    <AttributeTag iconName="layers" label={item.Size} />
                    <AttributeTag iconName="wind" label={item.Season} />
                    <AttributeTag iconName="activity" label={item.Condition} />
                </View>
            </View>

            <TouchableOpacity 
                style={styles.qrCol} 
                onPress={() => onPressQr(item)}
                activeOpacity={0.7}
            >
                <QRCode
                    value={String(itemId)}
                    size={40}
                />
            </TouchableOpacity>

            <View style={styles.sourceCol}>
                <Icon name="shield" size={10} color="#6366f1" />
                <Text style={styles.sourceText} numberOfLines={1}>
                    {item.SourceType}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

const BatchItem = ({ item, onRemove, onPressQr }) => {
    const itemId = getInventoryId(item);
    return (
        <View style={styles.batchCard}>
            <View style={styles.batchImageBox}>
                {item.ItemImage ? (
                    <Image
                        source={{ uri: `${API_BASE}${item.ItemImage}` }}
                        style={styles.batchImage}
                        resizeMode="cover"
                    />
                ) : (
                    <View style={styles.batchImagePlaceholder}>
                        <Icon name="image" size={12} color="#d1d5db" />
                    </View>
                )}
            </View>
            <View style={styles.batchInfo}>
                <Text style={styles.batchId}>Inventory #{itemId}</Text>
                <Text style={styles.batchType} numberOfLines={1}>{item.ItemType}</Text>
                <Text style={styles.batchMeta}>
                    {categoryLabel(item.Category)} • {item.Size} • {item.Condition}
                </Text>
                {item.workerId ? (
                    <View style={[styles.workerBadge, {marginTop: 4}]}>
                        <Icon name="user-check" size={9} color="#6366f1" />
                        <Text style={styles.workerBadgeText}>Categorized by Worker #{item.workerId}</Text>
                    </View>
                ) : null}
            </View>
            <TouchableOpacity 
                style={[styles.qrCol, { marginRight: 4 }]} 
                onPress={() => onPressQr(item)}
                activeOpacity={0.7}
            >
                <QRCode
                    value={String(itemId)}
                    size={36}
                />
            </TouchableOpacity>
            <TouchableOpacity style={styles.batchRemoveBtn} onPress={() => onRemove(itemId)}>
                <Icon name="x" size={12} color="#fff" />
            </TouchableOpacity>
        </View>
    );
};

// ─── Success Overlay ──────────────────────────────────────────────────────────
const SuccessOverlay = ({ visible, result, requestId }) => {
    if (!visible || !result) return null;

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.successOverlay}>
                <View style={styles.successIconBox}>
                    <Icon name="check-circle" size={48} color="#6366f1" />
                </View>
                <Text style={styles.successTitle}>Dispatched!</Text>
                <Text style={styles.successSubtitle}>
                    {result.count} items assigned to Donee Request #{requestId}
                </Text>

                {result.riderAssigned ? (
                    <View style={styles.riderBox}>
                        <View style={styles.riderHeader}>
                            <View style={styles.riderBadge}>
                                <Text style={styles.riderBadgeText}>Rider Assigned</Text>
                            </View>
                        </View>
                        <Text style={styles.riderName}>{result.rider?.Name}</Text>
                        <Text style={styles.riderPhone}>{result.rider?.PhoneNo}</Text>
                    </View>
                ) : (
                    <View style={styles.noRiderBox}>
                        <Icon name="alert-circle" size={14} color="#fff" />
                        <Text style={styles.noRiderText}>No rider available. Assign manually.</Text>
                    </View>
                )}
            </View>
        </Modal>
    );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const Dispatch_Items = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const doneeRequest = route.params?.doneeRequest;

    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [searchQuery, setSearchQuery] = useState('');
    const [filterVisible, setFilterVisible] = useState(false);
    const [batchVisible, setBatchVisible] = useState(false);
    const [dispatching, setDispatching] = useState(false);
    const [dispatchError, setDispatchError] = useState('');
    const [dispatchSuccessData, setDispatchSuccessData] = useState(null);
    const [filters, setFilters] = useState({ category: 'All', size: 'All', season: 'All' });

    const [zoomQrModalVisible, setZoomQrModalVisible] = useState(false);
    const [zoomItem, setZoomItem] = useState(null);

    const handlePressQr = (item) => {
        setZoomItem(item);
        setZoomQrModalVisible(true);
    };

    useEffect(() => {
        if (!doneeRequest) navigation.goBack();
    }, [doneeRequest, navigation]);

    const getCategorizedHistory = async () => {
        try {
            const response = await fetch(`${API_BASE}Warehouse/GetHistory`);
            const data = await response.json();
            console.log("Categorized Data", data);
            return data;
        } catch (error) {
            throw new Error('Failed to fetch inventory history');
        }
    };

    const createDispatchBatch = async (data) => {
        try {
            const response = await fetch(`${API_BASE}Warehouse/CreateDispatchBatch`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            console.log("Data jo dispatch hona ha",data)
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Dispatch failed');
            return result;
        } catch (error) {
            throw new Error(error.message || 'Dispatch failed');
        }
    };

    const fetchInventory = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await getCategorizedHistory();
            console.log('\n===== GetHistory RAW API RESPONSE (first 2 items) =====');
            if (Array.isArray(data) && data.length > 0) {
                console.log('Item 0 ALL KEYS:', Object.keys(data[0]));
                console.log('Item 0 FULL DATA:', JSON.stringify(data[0], null, 2));
                if (data.length > 1) console.log('Item 1 FULL DATA:', JSON.stringify(data[1], null, 2));
            }
            console.log('=============================================\n');
            const available = (Array.isArray(data) ? data : []).filter(
                item => item.Status === 1
            );
            setInventory(available);
        } catch (e) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchInventory(); }, [fetchInventory]);

    const filteredItems = useMemo(() => {
        return inventory.filter(item => {
            const itemId = getInventoryId(item);
            const catFriendly = categoryLabel(item.Category);
            const matchSearch = searchQuery === '' ||
                (item.ItemType ?? '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                String(itemId ?? '').includes(searchQuery) || String(item.workerId ?? '').includes(searchQuery);
            const matchCat = filters.category === 'All' || catFriendly === filters.category;
            const matchSize = filters.size === 'All' || item.Size === filters.size;
            const matchSea = filters.season === 'All' || item.Season === filters.season;
            return matchSearch && matchCat && matchSize && matchSea;
        });
    }, [inventory, searchQuery, filters]);

    const toggleItem = (id) => {
        
        setSelectedIds(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const selectAll = () => {
        if (selectedIds.size === filteredItems.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredItems.map(i => getInventoryId(i))));
        }
    };

    const selectedItems = useMemo(
        () => inventory.filter(i => selectedIds.has(getInventoryId(i))),
        [inventory, selectedIds]
    );

    const handleDispatch = async () => {
        if (selectedIds.size === 0 || !doneeRequest) return;
        setDispatching(true);
        setDispatchError('');
        try {
            const userStr = await AsyncStorage.getItem('user');
            const userObj = userStr ? JSON.parse(userStr) : {};
            const dispatchingWorkerId = userObj.UserId || userObj.userId || userObj.Id || userObj.id || 0;
            const dispatchWarehouseId = userObj.WarehouseId || userObj.warehouseId || 0;

            const inventoryIdsArray = Array.from(selectedIds);
            console.log("Sending Inventory IDs to Backend:", inventoryIdsArray);

            const packageQrCodeStr = `DISPATCH_PKG_${doneeRequest.id || doneeRequest.DoneeRequestId || 1}`;

            const result = await createDispatchBatch({
                InventoryIds: inventoryIdsArray,
                ReceiverType: 'DONEE',
                DoneeRequestId: doneeRequest.id || doneeRequest.DoneeRequestId,
                DispatchingWorkerId: dispatchingWorkerId,
                WarehouseId: dispatchWarehouseId,
                PackageQrCode: packageQrCodeStr,
                OfficerQrCode: packageQrCodeStr,
            });

            const currentDispatchId = result.DispatchRecordId || result.dispatchRecordId
                || result.DispatchId || result.dispatchId
                || result.Id || result.id || 0;

            const ratingsList = selectedItems.map(item => ({
                DispatchRecordId: currentDispatchId,
                InventoryId: getInventoryId(item),
                CatagorizeWorkerId: item.workerId || item.WorkerId || item.CategorizeWorkerId || item.CategorizingWorkerId || item.SortingWorkerId || item.UserId || 0,
                DispatchingWorkerId: dispatchingWorkerId,
                WarehouseId: item.WareHouseId || item.WarehouseId || dispatchWarehouseId || 0,
                PackageQrCode: packageQrCodeStr,
                OfficerQrCode: packageQrCodeStr,
            }));

            await AsyncStorage.setItem('pending_rating_data', JSON.stringify(ratingsList));
            console.log('\n===== ASYNC STORAGE SAVED SUCCESSFULLY =====');
            console.log('Ratings List:', JSON.stringify(ratingsList, null, 2));
            console.log('=============================================\n');

            

            try {
                if (userObj && dispatchingWorkerId) {
                    await fetch(
                        `${API_BASE}Warehouse/CreateDoneeConversationAfterDispatch?doneeRequestId=${doneeRequest.id}&warehouseAdminId=${dispatchingWorkerId}`,
                        { method: 'POST' }
                    );
                }
            } catch (convErr) {
                console.log('Failed to initiate chat:', convErr.message);
            }

            setDispatchSuccessData(result);
            setBatchVisible(false);

            setTimeout(() => {
                navigation.goBack();
            }, 4000);
        } catch (e) {
            setDispatchError(e.message);
        } finally {
            setDispatching(false);
        }
    };

    if (!doneeRequest) return null;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#f9fafb" />

            <SuccessOverlay
                visible={!!dispatchSuccessData}
                result={dispatchSuccessData}
                requestId={doneeRequest.id}
            />

            <Modal visible={filterVisible} transparent animationType="slide">
                <TouchableOpacity style={styles.modalOverlay} onPress={() => setFilterVisible(false)} />
                <View style={styles.modalSheet}>
                    <Text style={styles.modalTitle}>Filters</Text>
                    {FILTER_OPTIONS.map(f => (
                        <View key={f.key} style={styles.filterGroup}>
                            <Text style={styles.filterLabel}>{f.label}</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {f.opts.map(opt => (
                                    <TouchableOpacity
                                        key={opt}
                                        style={[styles.filterChip, filters[f.key] === opt && styles.filterChipActive]}
                                        onPress={() => setFilters(prev => ({ ...prev, [f.key]: opt }))}
                                    >
                                        <Text style={[styles.filterChipText, filters[f.key] === opt && styles.filterChipTextActive]}>{opt}</Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>
                    ))}
                    <TouchableOpacity style={styles.applyBtn} onPress={() => setFilterVisible(false)}>
                        <Text style={styles.applyBtnText}>Apply Filters</Text>
                    </TouchableOpacity>
                </View>
            </Modal>

            <Modal visible={batchVisible} transparent animationType="slide">
                <View style={styles.batchOverlay}>
                    <View style={styles.batchSheet}>
                        <View style={styles.batchHeader}>
                            <View>
                                <Text style={styles.batchTitle}>Dispatch Batch</Text>
                                <Text style={styles.batchSubtitle}>Donee Request #{doneeRequest.id}</Text>
                            </View>
                            <View style={styles.batchCountBadge}>
                                <Text style={styles.batchCountText}>{selectedIds.size}</Text>
                            </View>
                        </View>
                        <FlatList
                            data={selectedItems}
                            keyExtractor={i => String(getInventoryId(i))}
                            contentContainerStyle={{ padding: 16, gap: 10 }}
                            renderItem={({ item }) => (
                                <BatchItem 
                                    item={item} 
                                    onRemove={toggleItem} 
                                    onPressQr={handlePressQr} 
                                />
                            )}
                        />
                        {dispatchError ? <View style={styles.dispatchError}><Text style={styles.dispatchErrorText}>{dispatchError}</Text></View> : null}
                        <View style={styles.batchActions}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setBatchVisible(false)} disabled={dispatching}>
                                <Text style={styles.cancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.dispatchBtn, (selectedIds.size === 0 || dispatching) && styles.dispatchBtnDisabled]}
                                onPress={handleDispatch}
                                disabled={selectedIds.size === 0 || dispatching}
                            >
                                {dispatching ? <ActivityIndicator color="#fff" /> : <Text style={styles.dispatchBtnText}>Dispatch ({selectedIds.size})</Text>}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Icon name="chevron-left" size={20} color="#6b7280" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Dispatch Items</Text>
                    <View style={styles.headerBadgeRow}>
                        <View style={styles.requestBadge}><Text style={styles.requestBadgeText}>Req #{doneeRequest.id}</Text></View>
                        <Text style={styles.recipientText}>{doneeRequest.recipientType}</Text>
                    </View>
                </View>
                <TouchableOpacity style={styles.refreshBtn} onPress={fetchInventory} disabled={loading}>
                    <Icon name="refresh-cw" size={15} color="#374151" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={filteredItems}
                keyExtractor={item => String(getInventoryId(item))}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={
                    <View>
                        <View style={styles.searchBar}>
                            <View style={styles.searchInputWrapper}>
                                <Icon name="search" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search inventory…"
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                />
                            </View>
                            <TouchableOpacity style={styles.filterBtn} onPress={() => setFilterVisible(true)}>
                                <Icon name="sliders" size={15} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.selectAllRow}>
                            <TouchableOpacity style={styles.selectAllLeft} onPress={selectAll}>
                                <View style={[styles.checkbox, filteredItems.length > 0 && selectedIds.size === filteredItems.length && styles.checkboxSelected]}>
                                    {selectedIds.size === filteredItems.length && <Icon name="check" size={11} color="#fff" />}
                                </View>
                                <Text style={styles.selectAllText}>Select All ({filteredItems.length})</Text>
                            </TouchableOpacity>
                        </View>

                        {loading && <ActivityIndicator size="large" color="#6366f1" style={{ margin: 20 }} />}
                        {error ? <Text style={{ color: 'red', textAlign: 'center' }}>{error}</Text> : null}
                    </View>
                }
                renderItem={({ item }) => (
                    <InventoryRow
                        item={item}
                        isSelected={selectedIds.has(getInventoryId(item))}
                        onToggle={toggleItem}
                        onPressQr={handlePressQr}
                    />
                )}
            />

            {selectedIds.size > 0 && (
                <TouchableOpacity style={styles.fab} onPress={() => setBatchVisible(true)}>
                    <Icon name="send" size={18} color="#fff" />
                    <Text style={styles.fabText}>View Batch ({selectedIds.size})</Text>
                </TouchableOpacity>
            )}

            {/* Zoom QR Code Modal */}
            <Modal visible={zoomQrModalVisible} transparent={true} animationType="fade">
                <TouchableOpacity 
                    style={styles.qrZoomOverlay} 
                    activeOpacity={1} 
                    onPress={() => { setZoomQrModalVisible(false); setZoomItem(null); }}
                >
                    <View style={styles.qrZoomContent} onStartShouldSetResponder={() => true}>
                        <Text style={styles.qrZoomTitle}>Item QR Code</Text>
                        {zoomItem && (
                            <View style={styles.qrZoomCard}>
                                <QRCode
                                    value={String(getInventoryId(zoomItem))}
                                    size={200}
                                />
                                <Text style={styles.qrZoomText}>ID: {getInventoryId(zoomItem)}</Text>
                                <Text style={styles.qrZoomDetails}>
                                    {zoomItem.ItemType} • {categoryLabel(zoomItem.Category)} • {zoomItem.Size}
                                </Text>
                                <Text style={styles.qrZoomSubDetails}>
                                    Season: {zoomItem.Season} | Condition: {zoomItem.Condition}
                                </Text>
                            </View>
                        )}
                        <TouchableOpacity 
                            style={styles.qrCloseBtn} 
                            onPress={() => { setZoomQrModalVisible(false); setZoomItem(null); }}
                        >
                            <Text style={styles.qrCloseBtnText}>CLOSE PREVIEW</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f9fafb' },
    listContent: { paddingHorizontal: 14, paddingBottom: 100 },
    header: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10 },
    backBtn: { padding: 10, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e5e7eb' },
    headerCenter: { flex: 1 },
    headerTitle: { fontSize: 18, fontWeight: '900', color: '#111827' },
    headerBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
    requestBadge: { backgroundColor: '#eef2ff', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2, borderWidth: 1, borderColor: '#c7d2fe' },
    requestBadgeText: { fontSize: 9, fontWeight: '900', color: '#6366f1' },
    recipientText: { fontSize: 9, fontWeight: '900', color: '#9ca3af', textTransform: 'uppercase' },
    refreshBtn: { padding: 10, backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e5e7eb' },
    searchBar: { flexDirection: 'row', gap: 10, backgroundColor: '#fff', borderRadius: 18, padding: 10, marginBottom: 10 },
    searchInputWrapper: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9fafb', borderRadius: 12, paddingHorizontal: 10 },
    searchInput: { flex: 1, fontSize: 13, fontWeight: '600', color: '#111827', height: 40 },
    filterBtn: { padding: 12, backgroundColor: '#6366f1', borderRadius: 12 },
    selectAllRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 8 },
    selectAllLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    selectAllText: { fontSize: 10, fontWeight: '900', color: '#6b7280' },
    checkbox: { width: 18, height: 18, borderRadius: 5, borderWidth: 1.5, borderColor: '#d1d5db', alignItems: 'center', justifyContent: 'center' },
    checkboxSelected: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
    inventoryRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 12, marginBottom: 8, gap: 10 },
    inventoryRowSelected: { backgroundColor: '#eef2ff', borderColor: '#c7d2fe' },
    itemImageBox: { width: 44, height: 44, borderRadius: 12, overflow: 'hidden' },
    itemImage: { width: '100%', height: '100%' },
    itemImagePlaceholder: { width: '100%', height: '100%', backgroundColor: '#f9fafb', alignItems: 'center', justifyContent: 'center' },
    itemInfo: { flex: 1 },
    itemType: { fontSize: 13, fontWeight: '900', color: '#111827' },
    itemId: { fontSize: 9, color: '#9ca3af' },
    attrRow: { flexDirection: 'row', gap: 4, marginTop: 5, flexWrap: 'wrap' },
    attrTag: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#f3f4f6', borderRadius: 6, paddingHorizontal: 5, paddingVertical: 2 },
    attrTagText: { fontSize: 8, fontWeight: '900', color: '#6b7280' },
    workerBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#eef2ff', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3, marginTop: 3, alignSelf: 'flex-start' },
    workerBadgeText: { fontSize: 8, fontWeight: '900', color: '#6366f1' },
    sourceCol: { alignItems: 'center', width: 60 },
    sourceText: { fontSize: 8, fontWeight: '900', color: '#374151' },
    fab: { position: 'absolute', bottom: 24, left: 20, right: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#6366f1', borderRadius: 20, paddingVertical: 16 },
    fabText: { fontSize: 13, fontWeight: '900', color: '#fff' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
    modalSheet: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, gap: 16 },
    modalTitle: { fontSize: 16, fontWeight: '900' },
    filterGroup: { gap: 8 },
    filterLabel: { fontSize: 9, fontWeight: '900', color: '#9ca3af' },
    filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, backgroundColor: '#f3f4f6', marginRight: 8 },
    filterChipActive: { backgroundColor: '#6366f1' },
    filterChipText: { fontSize: 12, color: '#6b7280' },
    filterChipTextActive: { color: '#fff' },
    applyBtn: { backgroundColor: '#6366f1', borderRadius: 16, padding: 14, alignItems: 'center' },
    applyBtnText: { color: '#fff', fontWeight: '900' },
    batchOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
    batchSheet: { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '85%' },
    batchHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, backgroundColor: '#f9fafb', borderTopLeftRadius: 28, borderTopRightRadius: 28 },
    batchTitle: { fontSize: 13, fontWeight: '900' },
    batchSubtitle: { fontSize: 10, color: '#6b7280' },
    batchCountBadge: { backgroundColor: '#6366f1', borderRadius: 14, width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
    batchCountText: { color: '#fff', fontWeight: '900' },
    batchCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16, padding: 12, gap: 10, borderWidth: 1, borderColor: '#f3f4f6' },
    batchImageBox: { width: 40, height: 40, borderRadius: 10, overflow: 'hidden' },
    batchImage: { width: '100%', height: '100%' },
    batchInfo: { flex: 1 },
    batchId: { fontSize: 8, color: '#d1d5db' },
    batchType: { fontSize: 12, fontWeight: '900' },
    batchMeta: { fontSize: 8, color: '#9ca3af' },
    batchRemoveBtn: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#ef4444', alignItems: 'center', justifyContent: 'center' },
    batchActions: { padding: 16, gap: 10 },
    cancelBtn: { padding: 13, borderRadius: 16, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center' },
    cancelBtnText: { color: '#6b7280', fontWeight: '900' },
    dispatchBtn: { padding: 15, backgroundColor: '#6366f1', borderRadius: 16, alignItems: 'center' },
    dispatchBtnDisabled: { opacity: 0.35 },
    dispatchBtnText: { color: '#fff', fontWeight: '900' },
    dispatchError: { padding: 12, backgroundColor: '#fef2f2', margin: 16, borderRadius: 12 },
    dispatchErrorText: { color: '#dc2626', fontSize: 11 },
    successOverlay: { flex: 1, backgroundColor: 'rgba(99, 102, 241, 0.98)', alignItems: 'center', justifyContent: 'center', padding: 32, gap: 20 },
    successIconBox: { width: 80, height: 80, backgroundColor: '#fff', borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
    successTitle: { fontSize: 40, fontWeight: '900', color: '#fff' },
    successSubtitle: { fontSize: 12, color: '#c7d2fe', textAlign: 'center' },
    riderBox: { backgroundColor: 'rgba(255, 255, 255, 0.15)', borderRadius: 20, padding: 20, width: '100%', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.3)' },
    riderHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
    riderBadge: { backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
    riderName: { fontSize: 24, fontWeight: '900', color: '#fff' },
    riderPhone: { fontSize: 16, fontWeight: '700', color: '#c7d2fe', marginTop: 4 },
    noRiderBox: { backgroundColor: '#ef4444', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8 },
    noRiderText: { fontSize: 12, fontWeight: '900', color: '#fff' },
    qrCol: {
        padding: 4,
        backgroundColor: '#f3f4f6',
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    qrZoomOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    qrZoomContent: {
        width: '85%',
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 5,
    },
    qrZoomTitle: {
        fontSize: 18,
        fontWeight: '900',
        color: '#111827',
        marginBottom: 16,
    },
    qrZoomCard: {
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f9fafb',
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: '#f3f4f6',
        width: '100%',
        marginBottom: 20,
    },
    qrZoomText: {
        fontSize: 14,
        fontWeight: '900',
        color: '#374151',
        marginTop: 12,
    },
    qrZoomDetails: {
        fontSize: 13,
        fontWeight: '700',
        color: '#4b5563',
        marginTop: 6,
        textAlign: 'center',
    },
    qrZoomSubDetails: {
        fontSize: 11,
        fontWeight: '600',
        color: '#9ca3af',
        marginTop: 4,
        textAlign: 'center',
    },
    qrCloseBtn: {
        backgroundColor: '#6366f1',
        borderRadius: 14,
        paddingVertical: 12,
        paddingHorizontal: 28,
        width: '100%',
        alignItems: 'center',
    },
    qrCloseBtnText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
});

export default Dispatch_Items;