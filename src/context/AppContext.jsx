import React, { createContext, useContext, useState, useEffect, useMemo, useRef } from 'react';
import { supabase } from '../supabaseClient';
import { apiFetch } from '../config/api';
import { normalizeDescriptionFormat } from '../features/normalization/description';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
    // Force local data mode for this project: business data is read/written via localStorage only.
    // Auth / users / roles still use RFQ shared Supabase.
    const LOCAL_DATA_MODE = true;
    const SNAPSHOT_KEY = 'df_local_snapshot_v1';
    const RECOVERY_FLAG_KEY = 'df_local_recovery_v1_done';
    const LS_KEYS = {
        customers: 'df_customers',
        products: 'df_products',
        forecast: 'df_forecast',
        advPartNumbers: 'df_adv_part_numbers',
        customerInventory: 'df_customer_inventory',
        weeklyForecast: 'df_weekly_forecast',
        detailedOrders: 'df_detailed_orders',
        ordersSummary: 'df_orders',
        rfqBomList: 'df_rfq_bom_list',
        versions: 'df_versions',
        activeVersionId: 'df_active_version_id'
    };
    const readLocalJson = (key, fallback) => {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            return JSON.parse(raw);
        } catch {
            return fallback;
        }
    };
    const hasArrayData = (v) => Array.isArray(v) && v.length > 0;
    const hasObjectData = (v) => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 0;
    const mapRfqBomRecord = (b) => {
        let parsedItems = [];
        if (Array.isArray(b.items)) parsedItems = b.items;
        else if (typeof b.items === 'string') {
            try { parsedItems = JSON.parse(b.items); } catch (e) {}
            if (!Array.isArray(parsedItems)) {
                if (parsedItems && typeof parsedItems === 'object') parsedItems = Object.values(parsedItems);
                else parsedItems = [];
            }
        } else if (b.items && typeof b.items === 'object') {
            parsedItems = Object.values(b.items);
        }

        return {
            id: b.id,
            name: b.name,
            topPartNo: b.top_part_no || b.topPartNo,
            description: normalizeDescriptionFormat(b.description),
            version: b.version,
            items: parsedItems,
            changeLog: b.change_log || b.changeLog || [],
            savedBy: b.saved_by || b.savedBy
        };
    };

    const RFQ_BOM_API_CANDIDATES = (() => {
        const raw = String(import.meta.env.VITE_RFQ_BOM_API_BASE_URL || '').trim();
        const envBases = raw
            ? raw.split(',').map(v => v.trim()).filter(Boolean)
            : [];
        const defaults = [
            String(import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8790').replace(/\/$/, '') + '/api'
        ];
        return Array.from(new Set([...envBases, ...defaults])).map(v => v.replace(/\/$/, ''));
    })();

    const fetchWithTimeout = async (url, options = {}, timeoutMs = 6000) => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            return await fetch(url, { ...options, signal: controller.signal });
        } finally {
            clearTimeout(timer);
        }
    };

    const fetchRfqBomsFromApi = async () => {
        let lastError = null;
        for (const base of RFQ_BOM_API_CANDIDATES) {
            try {
                const healthRes = await fetchWithTimeout(`${base}/health`);
                if (!healthRes.ok) throw new Error(`RFQ BOM health check ${healthRes.status}`);

                const res = await fetchWithTimeout(`${base}/boms`);
                if (!res.ok) throw new Error(`RFQ BOM API ${res.status}`);
                const payload = await res.json();
                const rows = Array.isArray(payload) ? payload : (Array.isArray(payload?.data) ? payload.data : []);
                return {
                    rows: rows.map(mapRfqBomRecord),
                    sourceBase: base
                };
            } catch (err) {
                lastError = err;
            }
        }
        const attempted = RFQ_BOM_API_CANDIDATES.join(', ');
        const isHtmlResponse = String(lastError?.message || '').includes("Unexpected token '<'");
        const reason = lastError?.name === 'AbortError'
            ? 'request timeout'
            : isHtmlResponse
                ? 'endpoint returned HTML instead of JSON API'
            : (lastError?.message || 'unknown error');
        throw new Error(`Unable to reach RFQ BOM API (${attempted}): ${reason}`);
    };
    // 1. Generate Rolling 13 Months
    const months = useMemo(() => {
        const result = [];
        const now = new Date();
        for (let i = 0; i < 13; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
            result.push({
                label: d.toLocaleString('default', { month: 'short', year: '2-digit' }),
                key: `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`
            });
        }
        return result;
    }, []);

    // 2. Customers (Fetched from Supabase)
    const [customers, setCustomers] = useState([]);
    const [isLoadingCustomers, setIsLoadingCustomers] = useState(true);

    // 3. Products (Fetched from Supabase)
    const [products, setProducts] = useState([]);
    const [isLoadingProducts, setIsLoadingProducts] = useState(true);

    // 4. Legacy Static BOMs (Fallback)
    const [boms, setBoms] = useState({});

    // 4b. RFQ BOM Data (Existing)
    const [rfqBomList, setRfqBomList] = useState([]);
    const [isLoadingBOMs, setIsLoadingBOMs] = useState(true);
    const [bomDataStatus, setBomDataStatus] = useState({
        source: LOCAL_DATA_MODE ? 'local-cache' : 'remote',
        warning: '',
        hasLocalCache: false
    });

    // 5. Forecast Data (Fetched from Supabase)
    const [forecastData, setForecastData] = useState({});
    const [advPartNumbers, setAdvPartNumbers] = useState({}); // { 'custId_partNo': advPartNo }
    const [customerInventory, setCustomerInventory] = useState({}); // { 'custId_partNo': qty }
    const [weeklyData, setWeeklyData] = useState({}); // { 'custId_partNo_monthIdx': [w1, w2, w3, w4] }
    const [isLoadingForecasts, setIsLoadingForecasts] = useState(true);

    // 6. Orders Data (Monthly Summary - Fetched from Supabase)
    const [ordersData, setOrdersData] = useState({});
    const [isLoadingOrders, setIsLoadingOrders] = useState(true);

    // 6b. Detailed Sales Orders (Fetched from Supabase)
    const [detailedOrders, setDetailedOrders] = useState([]);
    const [isLoadingDetailedOrders, setIsLoadingDetailedOrders] = useState(true);

    // 7. Versions (Fetched from Supabase)
    const [versions, setVersions] = useState([]);
    const [activeVersionId, setActiveVersionId] = useState(null);
    const [isLoadingVersions, setIsLoadingVersions] = useState(true);

    // 8. Import Exceptions (Temporary state for failed import rows)
    const [importExceptions, setImportExceptions] = useState([]);
    const [localDataReady, setLocalDataReady] = useState(false);

    // 9. Premium Notification State
    const [notification, setNotification] = useState({
        show: false,
        type: 'info', // 'info', 'success', 'error', 'confirm'
        message: '',
        onConfirm: null,
        onCancel: null
    });
    const persistTimerRef = useRef(null);
    const lastSnapshotRef = useRef('');
    const lastShardRefs = useRef({});
    const latestSnapshotRef = useRef(null);

    const setLocalIfChanged = (key, value) => {
        const s = JSON.stringify(value);
        if (s !== lastShardRefs.current[key]) {
            localStorage.setItem(key, s);
            lastShardRefs.current[key] = s;
        }
    };

    const persistLocalSnapshot = (snapshot) => {
        try {
            const serialized = JSON.stringify(snapshot);
            if (serialized !== lastSnapshotRef.current) {
                localStorage.setItem(SNAPSHOT_KEY, serialized);
                lastSnapshotRef.current = serialized;
            }

            // Keep legacy shards as a safety net; skip write if data unchanged.
            setLocalIfChanged(LS_KEYS.customers, snapshot.customers || []);
            setLocalIfChanged(LS_KEYS.products, snapshot.products || []);
            setLocalIfChanged(LS_KEYS.forecast, snapshot.forecastData || {});
            setLocalIfChanged(LS_KEYS.advPartNumbers, snapshot.advPartNumbers || {});
            setLocalIfChanged(LS_KEYS.customerInventory, snapshot.customerInventory || {});
            setLocalIfChanged(LS_KEYS.weeklyForecast, snapshot.weeklyData || {});
            setLocalIfChanged(LS_KEYS.detailedOrders, snapshot.detailedOrders || []);
            setLocalIfChanged(LS_KEYS.ordersSummary, snapshot.ordersData || {});
            setLocalIfChanged(LS_KEYS.rfqBomList, snapshot.rfqBomList || []);
            setLocalIfChanged(LS_KEYS.versions, snapshot.versions || []);
            const activeId = snapshot.activeVersionId || '';
            if (activeId !== lastShardRefs.current[LS_KEYS.activeVersionId]) {
                localStorage.setItem(LS_KEYS.activeVersionId, activeId);
                lastShardRefs.current[LS_KEYS.activeVersionId] = activeId;
            }
        } catch (err) {
            console.error('Persist local snapshot failed:', err);
        }
    };

    // --- Data Fetching ---
    useEffect(() => {
        const fetchAllData = async () => {
            try {
                // Customers: local first, Supabase as initial seed fallback.
                const snapshot = readLocalJson(SNAPSHOT_KEY, null);
                const hasSnapshot = !!snapshot && typeof snapshot === 'object';
                if (LOCAL_DATA_MODE && hasSnapshot) {
                    setCustomers(Array.isArray(snapshot.customers) ? snapshot.customers : []);
                    setProducts(Array.isArray(snapshot.products) ? snapshot.products : []);
                    setForecastData(snapshot.forecastData && typeof snapshot.forecastData === 'object' ? snapshot.forecastData : {});
                    setAdvPartNumbers(snapshot.advPartNumbers && typeof snapshot.advPartNumbers === 'object' ? snapshot.advPartNumbers : {});
                    setCustomerInventory(snapshot.customerInventory && typeof snapshot.customerInventory === 'object' ? snapshot.customerInventory : {});
                    setWeeklyData(snapshot.weeklyData && typeof snapshot.weeklyData === 'object' ? snapshot.weeklyData : {});
                    setDetailedOrders(Array.isArray(snapshot.detailedOrders) ? snapshot.detailedOrders : []);
                    setOrdersData(snapshot.ordersData && typeof snapshot.ordersData === 'object' ? snapshot.ordersData : {});
                    setRfqBomList(Array.isArray(snapshot.rfqBomList) ? snapshot.rfqBomList : []);
                    const safeVersions = Array.isArray(snapshot.versions)
                        ? snapshot.versions.filter(v => v && typeof v === 'object' && v.id)
                        : [];
                    setVersions(safeVersions);
                    setActiveVersionId(snapshot.activeVersionId || (safeVersions.length > 0 ? safeVersions[safeVersions.length - 1].id : null));
                    setBomDataStatus({
                        source: Array.isArray(snapshot.rfqBomList) && snapshot.rfqBomList.length > 0 ? 'local-cache' : 'local-cache-empty',
                        warning: Array.isArray(snapshot.rfqBomList) && snapshot.rfqBomList.length > 0
                            ? ''
                            : 'Local BOM cache is empty. Forecast is not currently connected to a shared BOM source.',
                        hasLocalCache: Array.isArray(snapshot.rfqBomList) && snapshot.rfqBomList.length > 0
                    });
                } else {
                    const localCustomers = readLocalJson(LS_KEYS.customers, null);
                    const localProducts = readLocalJson(LS_KEYS.products, null);
                    const savedForecast = readLocalJson(LS_KEYS.forecast, null);
                    const savedAdvPartNumbers = readLocalJson(LS_KEYS.advPartNumbers, null);
                    const savedInventory = readLocalJson(LS_KEYS.customerInventory, null);
                    const savedWeekly = readLocalJson(LS_KEYS.weeklyForecast, null);
                    const savedRfqBomList = readLocalJson(LS_KEYS.rfqBomList, null);
                    const localDetailedOrders = readLocalJson(LS_KEYS.detailedOrders, null);
                    const localOrderSummary = readLocalJson(LS_KEYS.ordersSummary, null);
                    const localVersions = readLocalJson(LS_KEYS.versions, null);
                    const savedActiveVersion = localStorage.getItem(LS_KEYS.activeVersionId);

                    // One-time recovery gate: if local shards are empty/missing, bootstrap from Supabase once.
                    const recoveryDone = localStorage.getItem(RECOVERY_FLAG_KEY) === 'true';
                    const localLooksEmpty =
                        !hasArrayData(localCustomers) &&
                        !hasArrayData(localProducts) &&
                        !hasObjectData(savedForecast) &&
                        !hasArrayData(localDetailedOrders) &&
                        !hasObjectData(localOrderSummary) &&
                        !hasArrayData(localVersions) &&
                        !hasArrayData(savedRfqBomList);
                    const shouldRecoverFromRemote = LOCAL_DATA_MODE && !recoveryDone && localLooksEmpty;

                    const needCustomers = shouldRecoverFromRemote || !(LOCAL_DATA_MODE && hasArrayData(localCustomers));
                    const needProducts = shouldRecoverFromRemote || !(LOCAL_DATA_MODE && hasArrayData(localProducts));
                    const hasLocalForecast = hasObjectData(savedForecast) || hasObjectData(savedWeekly) || hasObjectData(savedInventory) || hasObjectData(savedAdvPartNumbers);
                    const needForecast = shouldRecoverFromRemote || !(LOCAL_DATA_MODE && hasLocalForecast);

                    // Fetch all needed tables in parallel
                    const [custResult, prodResult, fResult] = await Promise.all([
                        needCustomers ? supabase.from('customers').select('id,code,name,region,is_deleted').order('created_at', { ascending: true }) : Promise.resolve(null),
                        needProducts ? supabase.from('products').select('id,part_no,description').order('part_no', { ascending: true }) : Promise.resolve(null),
                        needForecast ? supabase.from('forecast_data').select('customer_id,product_part_no,month_key,quantity') : Promise.resolve(null),
                    ]);

                    if (LOCAL_DATA_MODE && Array.isArray(localCustomers)) {
                        setCustomers(localCustomers);
                    } else {
                        const { data: custData, error: custErr } = custResult || {};
                        if (!custErr) {
                            setCustomers((custData || []).map(c => ({
                                id: c.id,
                                code: c.code,
                                name: c.name,
                                region: c.region,
                                isDeleted: c.is_deleted,
                                is_deleted: c.is_deleted
                            })));
                        }
                    }

                    if (LOCAL_DATA_MODE && Array.isArray(localProducts)) {
                        setProducts(localProducts);
                    } else {
                        const { data: prodData, error: prodErr } = prodResult || {};
                        if (!prodErr) {
                            setProducts((prodData || []).map(p => ({
                                id: p.id,
                                partNo: p.part_no,
                                description: normalizeDescriptionFormat(p.description)
                            })));
                        }
                    }

                    if (LOCAL_DATA_MODE && hasLocalForecast) {
                        setForecastData(savedForecast || {});
                        setAdvPartNumbers(savedAdvPartNumbers || {});
                        setCustomerInventory(savedInventory || {});
                        setWeeklyData(savedWeekly || {});
                    } else {
                        const { data: fData, error: fErr } = fResult || {};
                        if (!fErr) {
                            const fMap = {};
                            const wMap = {};
                            fData.forEach(row => {
                                const key = `${row.customer_id}_${row.product_part_no}`;
                                if (!fMap[key]) fMap[key] = Array(13).fill(0);
                                
                                const mKey = String(row.month_key);
                                if (mKey.includes('-')) {
                                    const [mIdx, wIdx] = mKey.split('-').map(Number);
                                    const wKey = `${key}_${mIdx}`;
                                    if (!wMap[wKey]) wMap[wKey] = [0, 0, 0, 0];
                                    if (wIdx >= 0 && wIdx < 4) {
                                        wMap[wKey][wIdx] = row.quantity;
                                    }
                                } else {
                                    const mIdx = parseInt(mKey);
                                    if (mIdx >= 0 && mIdx < 13) fMap[key][mIdx] = row.quantity;
                                }
                            });
                            Object.keys(wMap).forEach(wKey => {
                                const [custId, partNo, mIdxStr] = wKey.split('_');
                                const mIdx = Number(mIdxStr);
                                const monthKey = `${custId}_${partNo}`;
                                const weekSum = wMap[wKey].reduce((a, b) => a + b, 0);
                                if (!fMap[monthKey]) fMap[monthKey] = Array(13).fill(0);
                                if (weekSum > 0) {
                                    fMap[monthKey][mIdx] = weekSum;
                                }
                            });
                            setForecastData(fMap);
                            setAdvPartNumbers({});
                            setCustomerInventory({});
                            setWeeklyData(wMap);
                        }
                    }

                    // Orders: local first, Supabase as initial seed fallback.
                    const needOrders = shouldRecoverFromRemote || !(LOCAL_DATA_MODE && hasArrayData(localDetailedOrders));
                    const needVersions = shouldRecoverFromRemote || !(LOCAL_DATA_MODE && hasArrayData(localVersions));

                    // Fetch orders and versions in parallel
                    const [ordersResult, versionsResult] = await Promise.all([
                        needOrders ? supabase.from('detailed_orders').select('*') : Promise.resolve(null),
                        needVersions ? supabase.from('forecast_versions').select('*') : Promise.resolve(null),
                    ]);

                    if (LOCAL_DATA_MODE && hasArrayData(localDetailedOrders)) {
                        setDetailedOrders(localDetailedOrders);
                        if (localOrderSummary && typeof localOrderSummary === 'object') {
                            setOrdersData(localOrderSummary);
                        } else {
                            const oMap = {};
                            localDetailedOrders.forEach(row => {
                                const key = `${row.customerId}_${row.productId}`;
                                if (!oMap[key]) oMap[key] = Array(13).fill(0);
                                if (!row.isTerminated && row.monthIndex >= 0 && row.monthIndex < 13) {
                                    oMap[key][row.monthIndex] += parseInt(row.quantity) || 0;
                                }
                            });
                            setOrdersData(oMap);
                        }
                    } else {
                        const { data: dOrders, error: dErr } = ordersResult || {};
                        if (!dErr) {
                            const mappedDOrders = (dOrders || []).map(o => ({
                                id: o.id,
                                orderNo: o.order_no,
                                customerId: o.customer_id,
                                customerName: o.customer_name,
                                productId: o.product_id,
                                productName: o.product_name,
                                quantity: o.quantity,
                                requestedDate: o.requested_date,
                                confirmedDate: o.confirmed_date,
                                actualDate: o.actual_date,
                                status: o.status,
                                monthIndex: o.month_index,
                                isTerminated: o.is_terminated,
                                is_terminated: o.is_terminated
                            }));
                            setDetailedOrders(mappedDOrders);
                            const oMap = {};
                            mappedDOrders.forEach(row => {
                                const key = `${row.customerId}_${row.productId}`;
                                if (!oMap[key]) oMap[key] = Array(13).fill(0);
                                if (!row.isTerminated && row.monthIndex >= 0 && row.monthIndex < 13) {
                                    oMap[key][row.monthIndex] += parseInt(row.quantity) || 0;
                                }
                            });
                            setOrdersData(oMap);
                        }
                    }

                    if (LOCAL_DATA_MODE && hasArrayData(localVersions)) {
                        const safeVersions = localVersions.filter(v => v && typeof v === 'object' && v.id);
                        setVersions(safeVersions);
                        if (savedActiveVersion) setActiveVersionId(savedActiveVersion);
                        else if (safeVersions.length > 0) setActiveVersionId(safeVersions[safeVersions.length - 1].id);
                    } else {
                        const { data: vData, error: vErr } = versionsResult || {};
                        if (!vErr) {
                            setVersions(vData || []);
                            if (vData && vData.length > 0) setActiveVersionId(vData[vData.length - 1].id);
                        }
                    }

                    if (LOCAL_DATA_MODE) {
                        // Local cache is used immediately, then refreshed from RFQ API when available.
                        if (hasArrayData(savedRfqBomList)) {
                            setRfqBomList(savedRfqBomList);
                            setBomDataStatus({
                                source: 'local-cache',
                                warning: '',
                                hasLocalCache: true
                            });
                        }

                        try {
                            const { rows: apiBoms } = await fetchRfqBomsFromApi();
                            if (hasArrayData(apiBoms)) {
                                setRfqBomList(apiBoms);
                                setBomDataStatus({
                                    source: hasArrayData(savedRfqBomList) ? 'local-cache+api-refresh' : 'rfq-api',
                                    warning: '',
                                    hasLocalCache: true
                                });
                            } else if (!hasArrayData(savedRfqBomList)) {
                                setBomDataStatus({
                                    source: 'rfq-api-empty',
                                    warning: 'RFQ BOM API returned no BOM records.',
                                    hasLocalCache: false
                                });
                            }
                        } catch (apiErr) {
                            if (shouldRecoverFromRemote) {
                                const { data: rfqData, error: rfqErr } = await supabase.from('boms').select('*');
                                if (!rfqErr) {
                                    const mapped = (rfqData || []).map(mapRfqBomRecord);
                                    setRfqBomList(mapped);
                                    setBomDataStatus({
                                        source: 'remote-bootstrap',
                                        warning: '',
                                        hasLocalCache: mapped.length > 0
                                    });
                                } else if (!hasArrayData(savedRfqBomList)) {
                                    console.error('Error recovering BOMs from remote source:', rfqErr);
                                    setBomDataStatus({
                                        source: 'rfq-api+remote-failed',
                                        warning: 'Unable to reach RFQ API and remote BOM source; no local BOM cache found.',
                                        hasLocalCache: false
                                    });
                                }
                            } else if (!hasArrayData(savedRfqBomList)) {
                                setBomDataStatus({
                                    source: 'rfq-api-unavailable',
                                    warning: 'RFQ BOM API is unavailable and no local BOM cache exists.',
                                    hasLocalCache: false
                                });
                            }
                            console.warn('RFQ BOM API refresh failed:', apiErr);
                        }
                    }

                    if (LOCAL_DATA_MODE && shouldRecoverFromRemote) {
                        localStorage.setItem(RECOVERY_FLAG_KEY, 'true');
                    }
                }

                if (!LOCAL_DATA_MODE) {
                    // RFQ BOMs — remote fetch path retained for compatibility if local mode is ever disabled.
                    const { data: rfqData, error: rfqErr } = await supabase.from('boms').select('*');
                    if (!rfqErr) {
                        setRfqBomList((rfqData || []).map(mapRfqBomRecord));
                        setBomDataStatus({
                            source: 'remote',
                            warning: '',
                            hasLocalCache: false
                        });
                    } else {
                        console.error('Error fetching BOMs from remote source:', rfqErr);
                        setBomDataStatus({
                            source: 'remote-failed',
                            warning: 'Unable to reach the shared BOM source.',
                            hasLocalCache: false
                        });
                    }
                }

            } catch (err) {
                console.error('Error fetching data from Supabase:', err);
            } finally {
                setIsLoadingCustomers(false);
                setIsLoadingProducts(false);
                setIsLoadingForecasts(false);
                setIsLoadingOrders(false);
                setIsLoadingDetailedOrders(false);
                setIsLoadingVersions(false);
                setIsLoadingBOMs(false);
                setLocalDataReady(true);
            }
        };

        fetchAllData();
    }, []);

    // 8. Termination States (Soft-Delete for Orders and BOMs)
    const [terminatedOrders, setTerminatedOrders] = useState(new Set());
    const [terminatedBoms, setTerminatedBoms] = useState(new Set());

    // 8b. Authentication State (Shared with RFQ System)
    const SESSION_KEY = 'rfq_session';
    const API_TOKEN_KEY = 'rfq_api_token';
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem(SESSION_KEY);
        if (!saved) return null;
        try {
            const parsed = JSON.parse(saved);
            return parsed && typeof parsed === 'object' ? parsed : null;
        } catch {
            // Prevent refresh crash if legacy/corrupted session exists.
            localStorage.removeItem(SESSION_KEY);
            return null;
        }
    });
    const [isLoadingAuth, setIsLoadingAuth] = useState(false);

    const safeBToA = (str) => {
        try {
            return btoa(unescape(encodeURIComponent(str)));
        } catch (e) {
            return btoa(str);
        }
    };

    const ADMIN_USERNAME = 'admin';
    const ADMIN_PLAINTEXT_PASSWORD = 'admin';

    const ensureLocalAdminUser = () => {
        const adminPasswordB64 = safeBToA(ADMIN_PLAINTEXT_PASSWORD);
        const users = readLocalJson('df_users', []);
        const list = Array.isArray(users) ? users : [];
        const idx = list.findIndex(u => String(u?.username || '').trim().toLowerCase() === ADMIN_USERNAME);

        if (idx >= 0) {
            const current = list[idx] || {};
            const patched = {
                ...current,
                name: current.name || 'Admin',
                username: ADMIN_USERNAME,
                role: 'admin',
                password: adminPasswordB64
            };
            const next = [...list];
            next[idx] = patched;
            localStorage.setItem('df_users', JSON.stringify(next));
            return next;
        }

        const next = [
            ...list,
            {
                id: `user-admin-${Date.now()}`,
                name: 'Admin',
                username: ADMIN_USERNAME,
                email: '',
                role: 'admin',
                password: adminPasswordB64
            }
        ];
        localStorage.setItem('df_users', JSON.stringify(next));
        return next;
    };

    // Ensure a recoverable local admin account always exists for this app.
    useEffect(() => {
        try {
            ensureLocalAdminUser();
        } catch (err) {
            console.error('Failed to ensure default admin user:', err);
        }
    }, []);

    const login = async (username, password) => {
        const cleanUsername = String(username || '').trim().toLowerCase();
        const cleanPassword = String(password || '').trim();

        // 1) Prefer server auth (multi-user mode)
        try {
            setIsLoadingAuth(true);
            const resp = await apiFetch('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ username: cleanUsername, password: cleanPassword })
            });
            const session = {
                id: resp?.user?.id,
                name: resp?.user?.username || cleanUsername,
                username: resp?.user?.username || cleanUsername,
                email: '',
                role: resp?.user?.role || 'planner',
                permissions: {},
                authMode: 'api'
            };
            setUser(session);
            localStorage.setItem(SESSION_KEY, JSON.stringify(session));
            if (resp?.token) localStorage.setItem(API_TOKEN_KEY, resp.token);
            return session;
        } catch (_apiErr) {
            // fall through to local fallback
        } finally {
            setIsLoadingAuth(false);
        }

        // 2) Hard fallback for local mode: guarantee admin/admin can always enter.
        if (cleanUsername === ADMIN_USERNAME && cleanPassword === ADMIN_PLAINTEXT_PASSWORD) {
            const nextUsers = ensureLocalAdminUser();
            const adminUser = Array.isArray(nextUsers)
                ? nextUsers.find(u => String(u?.username || '').trim().toLowerCase() === ADMIN_USERNAME)
                : null;

            const session = {
                id: adminUser?.id || `user-admin-${Date.now()}`,
                name: adminUser?.name || 'Admin',
                username: ADMIN_USERNAME,
                email: adminUser?.email || '',
                role: 'admin',
                permissions: {},
                authMode: 'local'
            };

            setUser(session);
            localStorage.setItem(SESSION_KEY, JSON.stringify(session));
            return session;
        }

        const encoded = safeBToA(cleanPassword);
        const localUsers = readLocalJson('df_users', []);
        const data = Array.isArray(localUsers)
            ? localUsers.find(u => String(u?.username || '').trim().toLowerCase() === cleanUsername && u.password === encoded)
            : null;

        if (!data) throw new Error('Invalid username or password');

        const session = {
            id: data.id,
            name: data.name,
            username: data.username,
            email: data.email,
            role: data.role,
            permissions: {},
            authMode: 'local'
        };

        setUser(session);
        localStorage.setItem(SESSION_KEY, JSON.stringify(session));
        return session;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(API_TOKEN_KEY);
    };

    // API bootstrap (multi-user server mode)
    useEffect(() => {
        const token = localStorage.getItem(API_TOKEN_KEY);
        if (!token || !user || user.authMode !== 'api') return;

        let cancelled = false;
        (async () => {
            try {
                const boot = await apiFetch('/api/bootstrap', { token });
                if (cancelled) return;

                const nextCustomers = Array.isArray(boot?.customers) ? boot.customers : [];
                const nextProducts = Array.isArray(boot?.products) ? boot.products : [];
                const nextBoms = Array.isArray(boot?.boms) ? boot.boms : [];
                const rows = Array.isArray(boot?.forecastRows) ? boot.forecastRows : [];

                setCustomers(nextCustomers);
                setProducts(nextProducts);
                setRfqBomList(nextBoms.map((b, idx) => ({
                    id: b.id || `api-bom-${idx}`,
                    topPartNo: b.topPartNo,
                    partNo: b.componentPartNo,
                    quantity: b.qty,
                    description: b.description || ''
                })));

                const fMap = {};
                rows.forEach((r) => {
                    const cId = String(r.customerId);
                    const pNo = String(r.partNo || '');
                    const monthKey = String(r.monthKey || '');
                    const monthIdx = months.findIndex(m => m.key === monthKey);
                    if (monthIdx < 0 || !pNo) return;
                    const key = `${cId}_${pNo}`;
                    if (!fMap[key]) fMap[key] = Array(13).fill(0);
                    fMap[key][monthIdx] = Number(r.qty || 0);
                });
                setForecastData(fMap);
            } catch (err) {
                console.error('API bootstrap failed, keep local snapshot:', err);
            }
        })();

        return () => { cancelled = true; };
    }, [user, months]);

    // 9. Persistence Effect
    useEffect(() => {
        // Prevent first-render empty state from overwriting existing local data
        // before initial hydration completes.
        if (!localDataReady) return;
        const snapshot = {
            customers,
            products,
            forecastData,
            advPartNumbers,
            customerInventory,
            weeklyData,
            detailedOrders,
            ordersData,
            rfqBomList,
            versions,
            activeVersionId: activeVersionId || null
        };
        latestSnapshotRef.current = snapshot;
        if (persistTimerRef.current) clearTimeout(persistTimerRef.current);

        persistTimerRef.current = setTimeout(() => {
            persistLocalSnapshot(snapshot);
        }, 300);

        return () => {
            if (persistTimerRef.current) clearTimeout(persistTimerRef.current);
        };
    }, [localDataReady, customers, products, forecastData, advPartNumbers, customerInventory, weeklyData, detailedOrders, ordersData, rfqBomList, versions, activeVersionId]);

    // Ensure latest edits are not lost on tab close / HMR refresh.
    useEffect(() => {
        const flushNow = () => {
            if (persistTimerRef.current) {
                clearTimeout(persistTimerRef.current);
                persistTimerRef.current = null;
            }
            if (latestSnapshotRef.current) {
                persistLocalSnapshot(latestSnapshotRef.current);
            }
        };

        window.addEventListener('pagehide', flushNow);
        window.addEventListener('beforeunload', flushNow);
        return () => {
            flushNow();
            window.removeEventListener('pagehide', flushNow);
            window.removeEventListener('beforeunload', flushNow);
        };
    }, []);

    // --- Undo/Redo History Logic ---
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);

    const recordHistory = (snap) => {
        const nextSnap = snap || {
            customers: JSON.parse(JSON.stringify(customers)),
            forecast: JSON.parse(JSON.stringify(forecastData)),
            advPartNumbers: JSON.parse(JSON.stringify(advPartNumbers)),
            inventory: JSON.parse(JSON.stringify(customerInventory)),
            weekly: JSON.parse(JSON.stringify(weeklyData)),
            orders: JSON.parse(JSON.stringify(ordersData)),
            terminatedOrders: new Set(terminatedOrders),
            terminatedBoms: new Set(terminatedBoms)
        };

        setHistory(prev => {
            const truncated = prev.slice(0, historyIndex + 1);
            const next = [...truncated, nextSnap].slice(-50); // Keep last 50 steps
            setHistoryIndex(next.length - 1);
            return next;
        });
    };

    const undo = () => {
        if (historyIndex > 0) {
            const prevIndex = historyIndex - 1;
            const snap = history[prevIndex];
            setCustomers(snap.customers);
            setForecastData(snap.forecast);
            if (snap.advPartNumbers) setAdvPartNumbers(snap.advPartNumbers);
            if (snap.inventory) setCustomerInventory(snap.inventory);
            if (snap.weekly) setWeeklyData(snap.weekly);
            setOrdersData(snap.orders);
            setTerminatedOrders(new Set(snap.terminatedOrders || []));
            setTerminatedBoms(new Set(snap.terminatedBoms || []));
            setHistoryIndex(prevIndex);
        } else if (historyIndex === 0) {
            // If we are at the first saved state, we might want to go back to "initial" 
            // but for simplicity, let's assume index 0 is the first state.
        }
    };

    const redo = () => {
        if (historyIndex < history.length - 1) {
            const nextIndex = historyIndex + 1;
            const snap = history[nextIndex];
            setCustomers(snap.customers);
            setForecastData(snap.forecast);
            if (snap.advPartNumbers) setAdvPartNumbers(snap.advPartNumbers);
            if (snap.inventory) setCustomerInventory(snap.inventory);
            if (snap.weekly) setWeeklyData(snap.weekly);
            setOrdersData(snap.orders);
            setTerminatedOrders(new Set(snap.terminatedOrders || []));
            setTerminatedBoms(new Set(snap.terminatedBoms || []));
            setHistoryIndex(nextIndex);
        }
    };

    // Initialize history on first load
    useEffect(() => {
        if (history.length === 0) {
            recordHistory();
        }
    }, []);

    // Actions
    const deleteCustomer = async (id) => {
        const token = localStorage.getItem(API_TOKEN_KEY);
        if (user?.authMode === 'api' && token) {
            await apiFetch(`/api/customers/${id}/status`, {
                method: 'PUT',
                token,
                body: JSON.stringify({ isDeleted: true })
            });
        } else if (!LOCAL_DATA_MODE) {
            const { error } = await supabase.from('customers').update({ is_deleted: true }).eq('id', id);
            if (error) {
                console.error('Error deleting customer:', error);
                return;
            }
        }
        setCustomers(prev => prev.map(c =>
            c.id === id ? { ...c, isDeleted: true, is_deleted: true } : c
        ));
    };

    const toggleCustomerStatus = async (id, isDeleted) => {
        const token = localStorage.getItem(API_TOKEN_KEY);
        if (user?.authMode === 'api' && token) {
            await apiFetch(`/api/customers/${id}/status`, {
                method: 'PUT',
                token,
                body: JSON.stringify({ isDeleted: !!isDeleted })
            });
        } else if (!LOCAL_DATA_MODE) {
            const { error } = await supabase.from('customers').update({ is_deleted: isDeleted }).eq('id', id);
            if (error) {
                console.error('Error toggling customer status:', error);
                return;
            }
        }
        setCustomers(prev => prev.map(c =>
            c.id === id ? { ...c, isDeleted: isDeleted, is_deleted: isDeleted } : c
        ));
    };

    const deleteAllCustomers = async () => {
        const token = localStorage.getItem(API_TOKEN_KEY);
        if (user?.authMode === 'api' && token) {
            await apiFetch('/api/customers/delete-all', {
                method: 'PUT',
                token
            });
        } else if (!LOCAL_DATA_MODE) {
            const { error } = await supabase.from('customers').update({ is_deleted: true }).neq('id', '00000000-0000-0000-0000-000000000000');
            if (error) {
                console.error('Error deleting all customers:', error);
                return;
            }
        }
        setCustomers(prev => prev.map(c => ({ ...c, isDeleted: true, is_deleted: true })));
    };

    const updateForecast = async (customerId, partNo, monthIdx, value, weekIdx = null) => {
        const newVal = parseInt(value) || 0;
        const key = `${customerId}_${partNo}`;
        const wKey = `${key}_${monthIdx}`;

        if (weekIdx !== null) {
            // UPDATING SPECIFIC WEEK
            const currentWeeks = weeklyData[wKey] || Array(4).fill(Math.round((forecastData[key]?.[monthIdx] || 0) / 4));
            const newWeeks = [...currentWeeks];
            newWeeks[weekIdx] = newVal;
            const newMonthTotal = newWeeks.reduce((a, b) => a + b, 0);

            const token = localStorage.getItem(API_TOKEN_KEY);
            if (user?.authMode === 'api' && token) {
                await apiFetch('/api/forecast/cell', {
                    method: 'PUT',
                    token,
                    body: JSON.stringify({ customerId: String(customerId), partNo, monthKey: `${monthIdx}-${weekIdx}`, qty: newVal })
                });
                await apiFetch('/api/forecast/cell', {
                    method: 'PUT',
                    token,
                    body: JSON.stringify({ customerId: String(customerId), partNo, monthKey: String(monthIdx), qty: newMonthTotal })
                });
            } else if (!LOCAL_DATA_MODE) {
                // 1. Update DB (Week record)
                const { error: wErr } = await supabase.from('forecast_data').upsert({
                    customer_id: String(customerId),
                    product_part_no: partNo,
                    month_key: `${monthIdx}-${weekIdx}`,
                    quantity: newVal
                }, { onConflict: 'customer_id, product_part_no, month_key' });

                // 2. Update DB (Monthly total record for performance/compat)
                const { error: mErr } = await supabase.from('forecast_data').upsert({
                    customer_id: String(customerId),
                    product_part_no: partNo,
                    month_key: String(monthIdx),
                    quantity: newMonthTotal
                }, { onConflict: 'customer_id, product_part_no, month_key' });

                if (wErr || mErr) {
                    console.error('Error updating weekly forecast:', wErr || mErr);
                    return;
                }
            }

            // Update State
            setWeeklyData(prev => ({ ...prev, [wKey]: newWeeks }));
            setForecastData(prev => {
                const newList = [...(prev[key] || Array(13).fill(0))];
                newList[monthIdx] = newMonthTotal;
                return { ...prev, [key]: newList };
            });

        } else {
            // UPDATING ENTIRE MONTH
            const token = localStorage.getItem(API_TOKEN_KEY);
            if (user?.authMode === 'api' && token) {
                await apiFetch('/api/forecast/cell', {
                    method: 'PUT',
                    token,
                    body: JSON.stringify({ customerId: String(customerId), partNo, monthKey: String(monthIdx), qty: newVal })
                });
            } else if (!LOCAL_DATA_MODE) {
                const { error } = await supabase.from('forecast_data').upsert({
                    customer_id: String(customerId),
                    product_part_no: partNo,
                    month_key: String(monthIdx),
                    quantity: newVal
                }, { onConflict: 'customer_id, product_part_no, month_key' });

                if (error) {
                    console.error('Error updating forecast:', error);
                    return;
                }
            }

            // When month total is updated directly, we need to decide what to do with weeks.
            // Simplest: just smear it until a week is manually edited.
            // Or delete weekly records for this month to force recalculation on next load.
            const smearWeeks = Array(4).fill(Math.round(newVal / 4));
            setWeeklyData(prev => ({ ...prev, [wKey]: smearWeeks }));

            setForecastData(prev => {
                const newList = [...(prev[key] || Array(13).fill(0))];
                newList[monthIdx] = newVal;
                return { ...prev, [key]: newList };
            });
        }
    };

    const updateCustomerInventory = (customerId, partNo, value) => {
        const qty = Math.max(0, parseInt(value, 10) || 0);
        const key = `${customerId}_${partNo}`;
        setCustomerInventory(prev => ({ ...prev, [key]: qty }));
    };

    const updateAdvPartNumber = (customerId, partNo, advPartNo) => {
        const key = `${customerId}_${partNo}`;
        const val = String(advPartNo || '').trim();
        setAdvPartNumbers(prev => ({ ...prev, [key]: val }));
    };

    const getVersionPayload = (rawVersionData) => {
        const safeObject = rawVersionData && typeof rawVersionData === 'object' ? rawVersionData : {};
        const isStructured =
            Object.prototype.hasOwnProperty.call(safeObject, 'forecastData') ||
            Object.prototype.hasOwnProperty.call(safeObject, 'weeklyData') ||
            Object.prototype.hasOwnProperty.call(safeObject, 'advPartNumbers') ||
            Object.prototype.hasOwnProperty.call(safeObject, 'customerInventory') ||
            Object.prototype.hasOwnProperty.call(safeObject, 'ordersData');

        if (isStructured) {
            return {
                forecastData: safeObject.forecastData && typeof safeObject.forecastData === 'object' ? safeObject.forecastData : {},
                weeklyData: safeObject.weeklyData && typeof safeObject.weeklyData === 'object' ? safeObject.weeklyData : {},
                advPartNumbers: safeObject.advPartNumbers && typeof safeObject.advPartNumbers === 'object' ? safeObject.advPartNumbers : {},
                customerInventory: safeObject.customerInventory && typeof safeObject.customerInventory === 'object' ? safeObject.customerInventory : {},
                ordersData: safeObject.ordersData && typeof safeObject.ordersData === 'object' ? safeObject.ordersData : {}
            };
        }

        // Backward compatibility: old versions stored only forecast map in `data`.
        return {
            forecastData: safeObject,
            weeklyData: {},
            advPartNumbers: {},
            customerInventory: {},
            ordersData: {}
        };
    };

    const loadVersion = (versionId) => {
        const version = versions.find(v => v.id === versionId);
        if (version) {
            recordHistory();
            const payload = getVersionPayload(version.data);
            setForecastData(JSON.parse(JSON.stringify(payload.forecastData)));
            setWeeklyData(JSON.parse(JSON.stringify(payload.weeklyData)));
            setAdvPartNumbers(JSON.parse(JSON.stringify(payload.advPartNumbers)));
            setCustomerInventory(JSON.parse(JSON.stringify(payload.customerInventory)));
            setOrdersData(JSON.parse(JSON.stringify(payload.ordersData)));
            setActiveVersionId(versionId);
        }
    };

    const importForecastData = async (monthlyUpdates, weeklyUpdates = {}, inventoryUpdates = {}, advPartNoUpdates = {}) => {
        const rows = [];
        
        // Handle Weekly Updates First (they take precedence for those specific month slots)
        Object.keys(weeklyUpdates).forEach(wKey => {
            const [customerId, productPartNo, mIdx] = wKey.split('_');
            const weeks = weeklyUpdates[wKey];
            const monthTotal = weeks.reduce((a, b) => a + b, 0);

            // Add 4 weekly rows
            weeks.forEach((qty, wIdx) => {
                rows.push({
                    customer_id: customerId,
                    product_part_no: productPartNo,
                    month_key: `${mIdx}-${wIdx}`,
                    quantity: qty
                });
            });

            // Ensure the month total row is also updated/inserted
            rows.push({
                customer_id: customerId,
                product_part_no: productPartNo,
                month_key: String(mIdx),
                quantity: monthTotal
            });

            // Remove this month from monthlyUpdates if it was also there to avoid double processing
            if (monthlyUpdates[`${customerId}_${productPartNo}`]) {
                // We'll handle sync in the state update block later
            }
        });

        // Handle Monthly Updates
        Object.keys(monthlyUpdates).forEach(key => {
            const [customerId, productPartNo] = key.split('_');
            monthlyUpdates[key].forEach((qty, mIdx) => {
                // If this specific month was already handled by weeklyUpdates, skip
                if (weeklyUpdates[`${key}_${mIdx}`]) return;

                // Insert/Update Monthly Total
                rows.push({
                    customer_id: customerId,
                    product_part_no: productPartNo,
                    month_key: String(mIdx),
                    quantity: qty
                });

                // Also "smear" weeks for consistency if desired, or let them be derived on load
                // The user said "每月放的部分可以以平均方式" - let's smear them in the DB too
                const average = Math.round(qty / 4);
                for (let w = 0; w < 4; w++) {
                    rows.push({
                        customer_id: customerId,
                        product_part_no: productPartNo,
                        month_key: `${mIdx}-${w}`,
                        quantity: average
                    });
                }
            });
        });

        const token = localStorage.getItem(API_TOKEN_KEY);
        if (user?.authMode === 'api' && token) {
            const apiRows = rows.map(r => ({
                customerId: r.customer_id,
                partNo: r.product_part_no,
                monthKey: r.month_key,
                qty: r.quantity
            }));
            await apiFetch('/api/forecast/import', {
                method: 'POST',
                token,
                body: JSON.stringify({ rows: apiRows, exceptions: [] })
            });
        } else if (!LOCAL_DATA_MODE) {
            const { error } = await supabase.from('forecast_data').upsert(rows, { onConflict: 'customer_id, product_part_no, month_key' });
            if (error) {
                console.error('Error importing forecast data:', error);
                throw error;
            }
        }

        // Update State
        setAdvPartNumbers(prev => ({ ...prev, ...advPartNoUpdates }));
        setCustomerInventory(prev => ({ ...prev, ...inventoryUpdates }));
        setWeeklyData(prev => ({ ...prev, ...weeklyUpdates }));
        let nextForecastSnapshot = null;
        setForecastData(prev => {
            const next = { ...prev };
            // Update monthly state based on monthlyUpdates
            Object.keys(monthlyUpdates).forEach(key => {
                next[key] = [...(monthlyUpdates[key])];
            });
            // Ensure any monthly state derived from weeklyUpdates is also present
            Object.keys(weeklyUpdates).forEach(wKey => {
                const [custId, partNo, mIdxStr] = wKey.split('_');
                const mIdx = Number(mIdxStr);
                const monthKey = `${custId}_${partNo}`;
                if (!next[monthKey]) next[monthKey] = Array(13).fill(0);
                next[monthKey][mIdx] = weeklyUpdates[wKey].reduce((a, b) => a + b, 0);
            });
            nextForecastSnapshot = JSON.parse(JSON.stringify(next));
            return next;
        });
        
        setActiveVersionId('unsaved');
        return {
            upsertedRows: rows.length,
            monthlyKeys: Object.keys(monthlyUpdates).length,
            weeklyKeys: Object.keys(weeklyUpdates).length,
            inventoryKeys: Object.keys(inventoryUpdates).length,
            advPartNoKeys: Object.keys(advPartNoUpdates).length,
            nextForecastData: nextForecastSnapshot
        };
    };

    const upsertProductsFromImport = async (partDescriptions = {}) => {
        const incoming = Object.entries(partDescriptions || {})
            .map(([partNo, description]) => ({
                partNo: String(partNo || '').trim(),
                description: normalizeDescriptionFormat(description)
            }))
            .filter(p => p.partNo);
        if (incoming.length === 0) return { upserted: 0 };

        if (!LOCAL_DATA_MODE) {
            const existingMap = new Map((products || []).map(p => [String(p.partNo || '').trim().toLowerCase(), p]));
            const toInsert = [];
            const toUpdate = [];
            incoming.forEach(item => {
                const k = item.partNo.toLowerCase();
                const existing = existingMap.get(k);
                if (!existing) {
                    toInsert.push(item);
                    return;
                }
                if (item.description && item.description !== (existing.description || '')) {
                    toUpdate.push({ id: existing.id, partNo: existing.partNo, description: item.description });
                }
            });

            if (toInsert.length > 0) {
                const { error: insErr } = await supabase.from('products').insert(
                    toInsert.map(p => ({ part_no: p.partNo, description: p.description || '' }))
                );
                if (insErr) {
                    console.error('Error inserting imported products:', insErr);
                }
            }
            if (toUpdate.length > 0) {
                await Promise.all(toUpdate.map(async (p) => {
                    const { error: updErr } = await supabase
                        .from('products')
                        .update({ description: normalizeDescriptionFormat(p.description) })
                        .eq('id', p.id);
                    if (updErr) {
                        console.error('Error updating imported product description:', updErr);
                    }
                }));
            }
        }

        const incomingMap = new Map(incoming.map(p => [p.partNo.toLowerCase(), p]));
        setProducts(prev => {
            const next = [...(prev || [])];
            const indexMap = new Map(next.map((p, i) => [String(p.partNo || '').trim().toLowerCase(), i]));

            incoming.forEach(item => {
                const k = item.partNo.toLowerCase();
                const idx = indexMap.get(k);
                if (idx === undefined) {
                    next.push({
                        id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                        partNo: item.partNo,
                        description: normalizeDescriptionFormat(item.description)
                    });
                } else if (item.description) {
                    next[idx] = { ...next[idx], description: normalizeDescriptionFormat(item.description) };
                }
            });

            // Preserve stable casing from first seen item, but refresh description if provided.
            next.forEach((p, i) => {
                const k = String(p.partNo || '').trim().toLowerCase();
                const incomingItem = incomingMap.get(k);
                if (!incomingItem) return;
                const nextDescription = normalizeDescriptionFormat(incomingItem.description || p.description || '');
                next[i] = { ...p, description: nextDescription };
            });
            return next;
        });

        return { upserted: incoming.length };
    };

    const importOrdersData = async (ordersList) => {
        // ordersList: { orderId, customerId, customerName, pn, quantity, monthIndex, monthLabel }
        const newDetailed = ordersList.map(o => ({
            id: `odr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            orderNo: o.orderId,
            customerId: o.customerId,
            customerName: o.customerName,
            productId: o.pn,
            productName: o.pn,
            quantity: parseInt(o.quantity) || 0,
            requestedDate: new Date(new Date().getFullYear(), new Date().getMonth() + o.monthIndex, 1).toISOString(),
            confirmedDate: new Date(new Date().getFullYear(), new Date().getMonth() + o.monthIndex, 1).toISOString(),
            actualDate: null,
            status: 'Processing',
            monthIndex: o.monthIndex,
            isTerminated: false,
            is_terminated: false
        }));

        if (!LOCAL_DATA_MODE) {
            const rows = newDetailed.map(o => ({
                order_no: o.orderNo,
                customer_id: o.customerId,
                customer_name: o.customerName,
                product_id: o.productId,
                product_name: o.productName,
                quantity: o.quantity,
                requested_date: o.requestedDate,
                confirmed_date: o.confirmedDate,
                status: o.status,
                month_index: o.monthIndex,
                is_terminated: o.is_terminated
            }));
            const { data, error } = await supabase.from('detailed_orders').insert(rows).select();
            if (error) {
                console.error('Error importing detailed orders:', error);
                throw error;
            }
            if (Array.isArray(data) && data.length > 0) {
                data.forEach((o, idx) => {
                    newDetailed[idx].id = o.id;
                });
            }
        }

        // Prepend newly imported rows so users can see them immediately in lists
        // that cap visible rows (e.g., top 50).
        setDetailedOrders(prev => [...newDetailed, ...prev]);

        // Re-sync summary ordersData
        setOrdersData(prev => {
            const next = { ...prev };
            newDetailed.forEach(o => {
                const key = `${o.customerId}_${o.productId}`;
                if (!next[key]) next[key] = Array(13).fill(0);
                if (o.monthIndex >= 0 && o.monthIndex < 13) {
                    next[key][o.monthIndex] += parseInt(o.quantity) || 0;
                }
            });
            return next;
        });
    };

    const importCustomersData = async (newCustomers) => {
        const rows = newCustomers.map((nc, idx) => ({
            id: `cust-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 8)}`,
            code: nc.code || `CS-${100 + customers.length + 1}`,
            name: nc.name,
            region: nc.region || 'Asia',
            isDeleted: false,
            is_deleted: false
        }));

        if (!LOCAL_DATA_MODE) {
            const { data, error } = await supabase.from('customers').insert(rows.map(r => ({
                code: r.code,
                name: r.name,
                region: r.region
            }))).select();
            if (error) {
                console.error('Error importing customers:', error);
                return;
            }
            setCustomers(prev => [...prev, ...((data || []).map(c => ({
                id: c.id,
                code: c.code,
                name: c.name,
                region: c.region,
                isDeleted: c.is_deleted,
                is_deleted: c.is_deleted
            })))]);
            return;
        }

        setCustomers(prev => [...prev, ...rows]);
    };

    const addCustomer = async (data) => {
        const mapped = {
            id: `cust-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            code: data.code || `CS-${100 + customers.length + 1}`,
            name: data.name,
            region: data.region || 'Asia',
            isDeleted: false,
            is_deleted: false
        };

        const token = localStorage.getItem(API_TOKEN_KEY);
        if (user?.authMode === 'api' && token) {
            const newCust = await apiFetch('/api/customers', {
                method: 'POST',
                token,
                body: JSON.stringify({ code: mapped.code, name: mapped.name, region: mapped.region })
            });
            mapped.id = newCust.id;
            mapped.isDeleted = !!newCust.isDeleted;
            mapped.is_deleted = !!newCust.isDeleted;
        } else if (!LOCAL_DATA_MODE) {
            const { data: newCust, error } = await supabase.from('customers').insert({
                code: mapped.code,
                name: mapped.name,
                region: mapped.region
            }).select().single();
            if (error) {
                console.error('Error adding customer:', error);
                throw error;
            }
            mapped.id = newCust.id;
            mapped.isDeleted = newCust.is_deleted;
            mapped.is_deleted = newCust.is_deleted;
        }
        
        setCustomers(prev => [...prev, mapped]);
        return mapped;
    };

    const addProduct = async (data) => {
        const mapped = {
            id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            partNo: data.partNo,
            description: normalizeDescriptionFormat(data.description)
        };

        const token = localStorage.getItem(API_TOKEN_KEY);
        if (user?.authMode === 'api' && token) {
            const newProd = await apiFetch('/api/products', {
                method: 'POST',
                token,
                body: JSON.stringify({ partNo: data.partNo, description: normalizeDescriptionFormat(data.description) })
            });
            mapped.id = newProd.id;
            mapped.partNo = newProd.partNo;
            mapped.description = normalizeDescriptionFormat(newProd.description);
        } else if (!LOCAL_DATA_MODE) {
            const { data: newProd, error } = await supabase.from('products').insert({
                part_no: data.partNo,
                description: normalizeDescriptionFormat(data.description)
            }).select().single();
            if (error) {
                console.error('Error adding product:', error);
                throw error;
            }
            mapped.id = newProd.id;
            mapped.partNo = newProd.part_no;
            mapped.description = normalizeDescriptionFormat(newProd.description);
        }
        
        setProducts(prev => [...prev, mapped]);
        return mapped;
    };

    const addExceptions = (rows) => {
        setImportExceptions(prev => [...prev, ...rows.map(r => ({
            ...r,
            exceptionId: Math.random().toString(36).substring(2, 9),
            timestamp: new Date().toISOString()
        }))]);
    };

    const clearException = (id) => {
        setImportExceptions(prev => prev.filter(e => e.exceptionId !== id));
    };

    const hardDeleteCustomer = async (id) => {
        const token = localStorage.getItem(API_TOKEN_KEY);
        if (user?.authMode === 'api' && token) {
            await apiFetch(`/api/customers/${id}`, {
                method: 'DELETE',
                token
            });
        } else if (!LOCAL_DATA_MODE) {
            const { error } = await supabase.from('customers').delete().eq('id', id);
            if (error) {
                console.error('Error hard deleting customer:', error);
                throw error;
            }
        }
        setCustomers(prev => prev.filter(c => c.id !== id));
    };

    const updateCustomer = async (id, data) => {
        const token = localStorage.getItem(API_TOKEN_KEY);
        if (user?.authMode === 'api' && token) {
            await apiFetch(`/api/customers/${id}`, {
                method: 'PUT',
                token,
                body: JSON.stringify({ code: data.code, name: data.name, region: data.region })
            });
        } else if (!LOCAL_DATA_MODE) {
            const { error } = await supabase.from('customers').update({
                code: data.code,
                name: data.name,
                region: data.region
            }).eq('id', id);
            if (error) {
                console.error('Error updating customer:', error);
                return;
            }
        }
        setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...data } : c));
    };

    const updatePartNumber = (customerId, oldPartNo, newPartNo) => {
        if (oldPartNo === newPartNo) return;
        recordHistory();
        setForecastData(prev => {
            const next = { ...prev };
            const oldKey = `${customerId}_${oldPartNo}`;
            const newKey = `${customerId}_${newPartNo}`;

            if (next[oldKey]) {
                next[newKey] = [...next[oldKey]];
                delete next[oldKey];
            }
            return next;
        });
        // Also move weekly data
        setWeeklyData(prev => {
            const next = { ...prev };
            Object.keys(next).forEach(wKey => {
                if (wKey.startsWith(`${customerId}_${oldPartNo}_`)) {
                    const mIdx = wKey.split('_').pop();
                    const newWKey = `${customerId}_${newPartNo}_${mIdx}`;
                    next[newWKey] = next[wKey];
                    delete next[wKey];
                }
            });
            return next;
        });
        setAdvPartNumbers(prev => {
            const next = { ...prev };
            const oldKey = `${customerId}_${oldPartNo}`;
            const newKey = `${customerId}_${newPartNo}`;
            if (Object.prototype.hasOwnProperty.call(next, oldKey)) {
                next[newKey] = next[oldKey];
                delete next[oldKey];
            }
            return next;
        });
        setCustomerInventory(prev => {
            const next = { ...prev };
            const oldKey = `${customerId}_${oldPartNo}`;
            const newKey = `${customerId}_${newPartNo}`;
            if (Object.prototype.hasOwnProperty.call(next, oldKey)) {
                next[newKey] = next[oldKey];
                delete next[oldKey];
            }
            return next;
        });
    };

    const clearPartNumberDemand = (partNo) => {
        const targetPn = String(partNo || '').trim();
        if (!targetPn) return 0;

        let removedForecastKeys = 0;
        let removedWeeklyKeys = 0;
        let removedOrderSummaryKeys = 0;
        let removedDetailedOrders = 0;
        let removedVersionKeys = 0;

        setForecastData(prev => {
            const next = { ...prev };
            Object.keys(next).forEach(k => {
                if (k.endsWith(`_${targetPn}`)) {
                    delete next[k];
                    removedForecastKeys++;
                }
            });
            return next;
        });

        setWeeklyData(prev => {
            const next = { ...prev };
            Object.keys(next).forEach(k => {
                if (k.includes(`_${targetPn}_`)) {
                    delete next[k];
                    removedWeeklyKeys++;
                }
            });
            return next;
        });

        setOrdersData(prev => {
            const next = { ...prev };
            Object.keys(next).forEach(k => {
                if (k.endsWith(`_${targetPn}`)) {
                    delete next[k];
                    removedOrderSummaryKeys++;
                }
            });
            return next;
        });
        setAdvPartNumbers(prev => {
            const next = { ...prev };
            Object.keys(next).forEach(k => {
                if (k.endsWith(`_${targetPn}`)) {
                    delete next[k];
                }
            });
            return next;
        });
        setCustomerInventory(prev => {
            const next = { ...prev };
            Object.keys(next).forEach(k => {
                if (k.endsWith(`_${targetPn}`)) {
                    delete next[k];
                }
            });
            return next;
        });

        setDetailedOrders(prev => {
            const filtered = prev.filter(o => {
                const pn = o?.productId || o?.productName || o?.pn || '';
                const keep = pn !== targetPn;
                if (!keep) removedDetailedOrders++;
                return keep;
            });
            return filtered;
        });

        setVersions(prev => {
            return prev.map(v => {
                const payload = getVersionPayload(v.data);
                const nextForecastData = { ...(payload.forecastData || {}) };
                Object.keys(nextForecastData).forEach(k => {
                    if (k.endsWith(`_${targetPn}`)) {
                        delete nextForecastData[k];
                        removedVersionKeys++;
                    }
                });
                const data = {
                    ...payload,
                    forecastData: nextForecastData
                };
                return { ...v, data };
            });
        });

        return removedForecastKeys + removedWeeklyKeys + removedOrderSummaryKeys + removedDetailedOrders + removedVersionKeys;
    };

    const terminateOrder = async (orderId) => {
        const isCurrentlyTerminated = terminatedOrders.has(orderId);
        if (!LOCAL_DATA_MODE) {
            const { error } = await supabase.from('detailed_orders').update({ is_terminated: !isCurrentlyTerminated }).eq('id', orderId);
            if (error) {
                console.error('Error terminating order:', error);
                return;
            }
        }

        setDetailedOrders(prev => prev.map(o =>
            o.id === orderId
                ? { ...o, isTerminated: !isCurrentlyTerminated, is_terminated: !isCurrentlyTerminated }
                : o
        ));

        setTerminatedOrders(prev => {
            const next = new Set(prev);
            if (next.has(orderId)) next.delete(orderId);
            else next.add(orderId);
            return next;
        });
    };

    const terminateBom = async (bomId) => {
        // Since BOMs are from the RFQ system (Read-Only in current context), 
        // we might just track termination locally or in a separate table.
        // For now, let's keep it in local state but could be synced to a 'terminated_boms' table if needed.
        setTerminatedBoms(prev => {
            const next = new Set(prev);
            if (next.has(bomId)) next.delete(bomId);
            else next.add(bomId);
            return next;
        });
    };

    const saveVersion = async (customName, dataOverride = null) => {
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const finalName = customName || `Snapshot ${dateStr} ${timeStr}`;
        const snapshotData = {
            forecastData: JSON.parse(JSON.stringify(dataOverride || forecastData || {})),
            weeklyData: JSON.parse(JSON.stringify(weeklyData || {})),
            advPartNumbers: JSON.parse(JSON.stringify(advPartNumbers || {})),
            customerInventory: JSON.parse(JSON.stringify(customerInventory || {})),
            ordersData: JSON.parse(JSON.stringify(ordersData || {}))
        };

        if (LOCAL_DATA_MODE) {
            const localVersion = {
                id: `local-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                name: finalName,
                date: now.toISOString(),
                data: JSON.parse(JSON.stringify(snapshotData))
            };
            setVersions(prev => [...prev, localVersion]);
            setActiveVersionId(localVersion.id);
            return;
        }

        const { data, error } = await supabase.from('forecast_versions').insert({
            name: finalName,
            date: now.toISOString(),
            data: snapshotData
        }).select().single();

        if (error) {
            console.error('Error saving version:', error);
            return;
        }

        setVersions(prev => [...prev, data]);
        setActiveVersionId(data.id);
    };

    const deleteVersion = async (versionId) => {
        if (user?.role !== 'admin') {
            throw new Error('Only admin can delete forecast versions.');
        }

        if (LOCAL_DATA_MODE) {
            setVersions(prev => prev.filter(v => v.id !== versionId));
            if (activeVersionId === versionId) {
                setActiveVersionId('unsaved');
            }
            return;
        }

        const { error } = await supabase.from('forecast_versions').delete().eq('id', versionId);
        if (error) {
            console.error('Error deleting version:', error);
            throw error;
        }
        setVersions(prev => prev.filter(v => v.id !== versionId));
        if (activeVersionId === versionId) {
            setActiveVersionId('unsaved');
        }
    };

    const clearAllVersions = async () => {
        if (user?.role !== 'admin') {
            throw new Error('Only admin can clear forecast versions.');
        }

        const ids = versions.map(v => v.id).filter(Boolean);
        if (ids.length === 0) return;

        if (LOCAL_DATA_MODE) {
            setVersions([]);
            setForecastData({});
            setAdvPartNumbers({});
            setCustomerInventory({});
            setWeeklyData({});
            setDetailedOrders([]);
            setOrdersData({});
            setTerminatedOrders(new Set());
            setActiveVersionId('unsaved');
            return;
        }

        const { error } = await supabase.from('forecast_versions').delete().in('id', ids);
        if (error) {
            console.error('Error clearing forecast versions:', error);
            throw error;
        }

        setVersions([]);
        setForecastData({});
        setAdvPartNumbers({});
        setCustomerInventory({});
        setWeeklyData({});
        setDetailedOrders([]);
        setOrdersData({});
        setTerminatedOrders(new Set());
        setActiveVersionId('unsaved');
    };

    const confirmAction = (message, onConfirm) => {
        setNotification({
            show: true,
            type: 'confirm',
            message,
            onConfirm: async () => {
                // Close the dialog first for immediate UI feedback,
                // then run the potentially heavy callback.
                setNotification(prev => ({ ...prev, show: false }));
                try {
                    await Promise.resolve(onConfirm?.());
                } catch (err) {
                    console.error('Confirm action failed:', err);
                    setNotification({
                        show: true,
                        type: 'error',
                        message: err?.message || 'Action failed',
                        onConfirm: () => setNotification(prev => ({ ...prev, show: false })),
                        onCancel: null
                    });
                }
            },
            onCancel: () => setNotification(prev => ({ ...prev, show: false }))
        });
    };

    const showAlert = (message, type = 'info') => {
        setNotification({
            show: true,
            type,
            message,
            onConfirm: () => setNotification(prev => ({ ...prev, show: false })),
            onCancel: null
        });
    };

    const refreshRfqBoms = async () => {
        try {
            const { rows: apiBoms, sourceBase } = await fetchRfqBomsFromApi();
            if (Array.isArray(apiBoms) && apiBoms.length > 0) {
                setRfqBomList(apiBoms);
                setBomDataStatus({
                    source: `rfq-api-manual-refresh:${sourceBase}`,
                    warning: '',
                    hasLocalCache: true
                });
                return { ok: true, source: 'api', count: apiBoms.length };
            }

            const cachedBoms = readLocalJson(LS_KEYS.rfqBomList, []);
            if (hasArrayData(cachedBoms)) {
                setRfqBomList(cachedBoms);
                setBomDataStatus({
                    source: 'local-cache-manual',
                    warning: 'RFQ BOM API returned no records. Using local BOM cache.',
                    hasLocalCache: true
                });
                return { ok: true, source: 'local-cache', count: cachedBoms.length, message: 'Using local BOM cache.' };
            }

            setBomDataStatus({
                source: 'rfq-api-empty',
                warning: 'RFQ BOM API returned no BOM records.',
                hasLocalCache: false
            });
            return { ok: false, source: 'api', count: 0, message: 'RFQ BOM API returned no records.' };
        } catch (apiErr) {
            // Fallback 1: remote shared BOM table
            try {
                const { data: rfqData, error: rfqErr } = await supabase.from('boms').select('*');
                if (!rfqErr) {
                    const mapped = (rfqData || []).map(mapRfqBomRecord);
                    if (mapped.length > 0) {
                        setRfqBomList(mapped);
                        setBomDataStatus({
                            source: 'supabase-fallback',
                            warning: 'RFQ BOM API is unreachable. Using Supabase fallback data.',
                            hasLocalCache: true
                        });
                        return {
                            ok: true,
                            source: 'supabase-fallback',
                            count: mapped.length,
                            message: `RFQ BOM API unreachable. Using Supabase fallback (${mapped.length} records).`
                        };
                    }
                }
            } catch {}

            const cachedBoms = readLocalJson(LS_KEYS.rfqBomList, []);
            if (hasArrayData(cachedBoms)) {
                setRfqBomList(cachedBoms);
                setBomDataStatus({
                    source: 'local-cache-fallback',
                    warning: 'RFQ BOM API is unreachable. Using local BOM cache.',
                    hasLocalCache: true
                });
                return {
                    ok: true,
                    source: 'local-cache',
                    count: cachedBoms.length,
                    message: 'RFQ BOM API unreachable. Using local BOM cache.'
                };
            }
            if (hasArrayData(rfqBomList)) {
                setBomDataStatus({
                    source: 'in-memory-fallback',
                    warning: 'RFQ BOM API is unreachable. Using current in-memory BOM data.',
                    hasLocalCache: true
                });
                return {
                    ok: true,
                    source: 'in-memory',
                    count: rfqBomList.length,
                    message: 'RFQ BOM API unreachable. Using in-memory BOM data.'
                };
            }

            setBomDataStatus({
                source: 'rfq-refresh-failed',
                warning: 'RFQ BOM API is unavailable and no fallback data exists. Keeping current BOM view.',
                hasLocalCache: false
            });
            return {
                ok: true,
                source: 'stale-empty',
                count: Array.isArray(rfqBomList) ? rfqBomList.length : 0,
                message: `${apiErr?.message || 'Refresh failed'}. RFQ API unreachable; keeping current BOM data.`
            };
        }
    };

    const contextValue = {
        isLocalDataMode: LOCAL_DATA_MODE,
        months,
        customers,
        products,
        boms,
        rfqBomList,
        isLoadingBOMs,
        bomDataStatus,
        forecastData,
        advPartNumbers,
        customerInventory,
        weeklyData, // Exported weeklyData
        ordersData,
        versions,
        activeVersionId,
        terminatedOrders,
        terminatedBoms,
        detailedOrders, // Added detailedOrders here
        importExceptions,
        user,
        isAuthenticated: !!user,
        isLoadingAuth,
        login,
        logout,
        updateForecast,
        updateAdvPartNumber,
        updateCustomerInventory,
        updatePartNumber,
        loadVersion,
        importForecastData,
        upsertProductsFromImport,
        importOrdersData,
        importCustomersData,
        addCustomer,
        addProduct,
        addExceptions,
        clearException,
        updateCustomer,
        saveVersion,
        deleteVersion, // Added deleteVersion
        clearAllVersions,
        deleteCustomer,
        toggleCustomerStatus,
        deleteAllCustomers,
        hardDeleteCustomer, // Added hardDeleteCustomer
        terminateOrder,
        terminateBom,
        clearPartNumberDemand,
        undo,
        redo,
        canUndo: historyIndex > 0,
        canRedo: historyIndex < history.length - 1,
        notification,
        setNotification,
        confirmAction,
        showAlert,
        refreshRfqBoms
    };

    return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};

export const useApp = () => useContext(AppContext);
