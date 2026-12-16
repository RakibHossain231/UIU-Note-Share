import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';

export interface BreadcrumbNode {
  label: string;
  to?: string;
  onClick?: () => void;
}

interface NavigationContextValue {
  /** Extra nested child levels registered by the active page */
  nestedNodes: BreadcrumbNode[];
  /** Optional handler invoked when clicking the page's own root node */
  onPageRootClick?: () => void;
  setNestedNodes: (nodes: BreadcrumbNode[], onRootClick?: () => void) => void;
  /** Whether the user entered the current course from /saved */
  cameFromSaved: boolean;
  /** True if there is an in-app previous page to step back to (Undo / Back) */
  canGoBack: boolean;
  /** True if there is an in-app next page to step forward to (Redo / Forward) */
  canGoForward: boolean;
  /** Move strictly 1 step back in in-app history */
  goBack: () => boolean;
  /** Move strictly 1 step forward in in-app history */
  goForward: () => boolean;
  /** Navigate back via history if targetUrl matches the previous entry, otherwise push targetUrl */
  navigateBackOrTo: (targetUrl: string) => void;
}

const STORAGE_KEY = 'uiu_nav_history_v1';

interface StoredNavState {
  maxIdx: number;
  keys: Record<number, string>;
  urls: Record<number, string>;
}

const getHistoryIdx = (): number => {
  if (typeof window === 'undefined') return 0;
  const idx = window.history.state?.idx;
  return typeof idx === 'number' && idx >= 0 ? idx : 0;
};

const readStoredNav = (currentIdx: number, currentKey: string, currentUrl: string): StoredNavState => {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredNavState;
      if (parsed && parsed.keys && parsed.keys[currentIdx] === currentKey) {
        return {
          maxIdx: Math.max(parsed.maxIdx ?? currentIdx, currentIdx),
          keys: { ...parsed.keys, [currentIdx]: currentKey },
          urls: { ...parsed.urls, [currentIdx]: currentUrl },
        };
      }
    }
  } catch {
    // ignore storage read errors
  }
  return {
    maxIdx: currentIdx,
    keys: { [currentIdx]: currentKey },
    urls: { [currentIdx]: currentUrl },
  };
};

const writeStoredNav = (state: StoredNavState) => {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage write errors
  }
};

const NavigationContext = createContext<NavigationContextValue>({
  nestedNodes: [],
  onPageRootClick: undefined,
  setNestedNodes: () => {},
  cameFromSaved: false,
  canGoBack: false,
  canGoForward: false,
  goBack: () => false,
  goForward: () => false,
  navigateBackOrTo: () => {},
});

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationType = useNavigationType();

  const currentUrl = `${location.pathname}${location.search}`;
  const initialIdx = getHistoryIdx();

  const historyStateRef = useRef<StoredNavState>(
    readStoredNav(initialIdx, location.key, currentUrl)
  );
  const [canGoBack, setCanGoBack] = useState<boolean>(initialIdx > 0);
  const [canGoForward, setCanGoForward] = useState<boolean>(
    initialIdx < historyStateRef.current.maxIdx
  );

  const [nestedNodes, setNestedNodesState] = useState<BreadcrumbNode[]>([]);
  const [onPageRootClick, setOnPageRootClick] = useState<(() => void) | undefined>(undefined);
  const [cameFromSaved, setCameFromSaved] = useState(false);
  const prevPathRef = useRef<string>(location.pathname);

  const setNestedNodes = useCallback((nodes: BreadcrumbNode[], onRootClick?: () => void) => {
    setNestedNodesState(nodes);
    setOnPageRootClick(() => onRootClick);
  }, []);

  // Synchronize exact Undo/Redo (Back/Forward) stack with React Router history
  useEffect(() => {
    const idx = getHistoryIdx();
    const state = historyStateRef.current;

    if (navigationType === 'PUSH') {
      // Pushing a new route discards any forward (redo) entries above idx
      const nextKeys: Record<number, string> = {};
      const nextUrls: Record<number, string> = {};
      for (const k of Object.keys(state.keys)) {
        const n = Number(k);
        if (n < idx) {
          nextKeys[n] = state.keys[n];
          nextUrls[n] = state.urls[n];
        }
      }
      nextKeys[idx] = location.key;
      nextUrls[idx] = currentUrl;
      historyStateRef.current = {
        maxIdx: idx,
        keys: nextKeys,
        urls: nextUrls,
      };
    } else {
      // POP or REPLACE preserves forward stack
      const nextMax = Math.max(state.maxIdx, idx);
      historyStateRef.current = {
        maxIdx: nextMax,
        keys: { ...state.keys, [idx]: location.key },
        urls: { ...state.urls, [idx]: currentUrl },
      };
    }

    writeStoredNav(historyStateRef.current);
    setCanGoBack(idx > 0);
    setCanGoForward(idx < historyStateRef.current.maxIdx);
  }, [location.key, currentUrl, navigationType]);

  // Track course entry origin & clear stale nested nodes on pathname switches
  useEffect(() => {
    const prev = prevPathRef.current;
    const current = location.pathname;

    if (current.startsWith('/course/')) {
      if (prev === '/saved') {
        setCameFromSaved(true);
      } else if (!prev.startsWith('/course/')) {
        setCameFromSaved(false);
      }
    } else {
      setCameFromSaved(false);
    }

    if (prev !== current) {
      setNestedNodesState([]);
      setOnPageRootClick(undefined);
    }
    prevPathRef.current = current;
  }, [location.pathname]);

  const goBack = useCallback(() => {
    const idx = getHistoryIdx();
    if (idx > 0) {
      navigate(-1);
      return true;
    }
    return false;
  }, [navigate]);

  const goForward = useCallback(() => {
    const idx = getHistoryIdx();
    if (idx < historyStateRef.current.maxIdx) {
      navigate(1);
      return true;
    }
    return false;
  }, [navigate]);

  const navigateBackOrTo = useCallback(
    (targetUrl: string) => {
      const idx = getHistoryIdx();
      const prevUrl = historyStateRef.current.urls[idx - 1];
      if (idx > 0 && prevUrl === targetUrl) {
        navigate(-1);
        return;
      }
      if (targetUrl !== currentUrl) {
        navigate(targetUrl);
      }
    },
    [navigate, currentUrl]
  );

  return (
    <NavigationContext.Provider
      value={{
        nestedNodes,
        onPageRootClick,
        setNestedNodes,
        cameFromSaved,
        canGoBack,
        canGoForward,
        goBack,
        goForward,
        navigateBackOrTo,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigationTrail = () => useContext(NavigationContext);
