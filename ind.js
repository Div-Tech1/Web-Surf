const ComponentFunction = function() {
  // @section:imports @depends:[]
  const React = require('react');
  const { useState, useEffect, useContext, useMemo, useCallback } = React;
  const { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert, Platform, StatusBar, ActivityIndicator, KeyboardAvoidingView, FlatList } = require('react-native');
  const { MaterialIcons } = require('@expo/vector-icons');
  const { createBottomTabNavigator } = require('@react-navigation/bottom-tabs');
  // @end:imports

  // @section:theme @depends:[]
  const storageStrategy = 'local';
  const primaryColor = '#1F2937';
  const accentColor = '#3B82F6';
  const backgroundColor = '#FFFFFF';
  const cardColor = '#F9FAFB';
  const textPrimary = '#111827';
  const textSecondary = '#6B7280';
  const designStyle = 'modern';
  // @end:theme

  // @section:navigation-setup @depends:[]
  const Tab = createBottomTabNavigator();
  // @end:navigation-setup

  // @section:ThemeContext @depends:[theme]
  const ThemeContext = React.createContext();
  const ThemeProvider = function(props) {
    const darkModeState = useState(false);
    const darkMode = darkModeState[0];
    const setDarkMode = darkModeState[1];
    
    const lightTheme = useMemo(function() {
      return {
        colors: {
          primary: primaryColor,
          accent: accentColor,
          background: backgroundColor,
          card: cardColor,
          textPrimary: textPrimary,
          textSecondary: textSecondary,
          border: '#E5E7EB',
          success: '#10B981',
          error: '#EF4444',
          warning: '#F59E0B'
        }
      };
    }, []);
    
    const darkTheme = useMemo(function() {
      return {
        colors: {
          primary: primaryColor,
          accent: accentColor,
          background: '#1F2937',
          card: '#374151',
          textPrimary: '#F9FAFB',
          textSecondary: '#D1D5DB',
          border: '#4B5563',
          success: '#10B981',
          error: '#EF4444',
          warning: '#F59E0B'
        }
      };
    }, []);
    
    const theme = darkMode ? darkTheme : lightTheme;
    
    const toggleDarkMode = useCallback(function() {
      setDarkMode(function(prev) { return !prev; });
    }, []);
    
    const value = useMemo(function() {
      return { 
        theme: theme, 
        darkMode: darkMode, 
        toggleDarkMode: toggleDarkMode, 
        designStyle: designStyle 
      };
    }, [theme, darkMode, toggleDarkMode]);
    
    return React.createElement(ThemeContext.Provider, { value: value }, props.children);
  };
  
  const useTheme = function() { 
    return useContext(ThemeContext); 
  };
  // @end:ThemeContext

  // @section:BrowserScreen-state @depends:[ThemeContext]
  const useBrowserScreenState = function() {
    const themeContext = useTheme();
    const theme = themeContext.theme;
    const urlState = useState('https://www.google.com');
    const currentUrl = urlState[0];
    const setCurrentUrl = urlState[1];
    const inputUrlState = useState('https://www.google.com');
    const inputUrl = inputUrlState[0];
    const setInputUrl = inputUrlState[1];
    const historyState = useState([
      {
        url: 'https://www.google.com',
        timestamp: Date.now(),
        title: 'Google'
      }
    ]);
    const history = historyState[0];
    const setHistory = historyState[1];
    const historyIndexState = useState(0);
    const historyIndex = historyIndexState[0];
    const setHistoryIndex = historyIndexState[1];
    const loadingState = useState(false);
    const loading = loadingState[0];
    const setLoading = loadingState[1];
    const privacySettingsState = useState({
      adBlocker: true,
      trackerBlocker: true
    });
    const privacySettings = privacySettingsState[0];
    const setPrivacySettings = privacySettingsState[1];
    const searchEngineState = useState('google');
    const searchEngine = searchEngineState[0];
    const setSearchEngine = searchEngineState[1];
    const downloadModalState = useState(false);
    const showDownloadModal = downloadModalState[0];
    const setShowDownloadModal = downloadModalState[1];
    const pendingDownloadState = useState(null);
    const pendingDownload = pendingDownloadState[0];
    const setPendingDownload = pendingDownloadState[1];
    
    return {
      theme: theme,
      currentUrl: currentUrl,
      setCurrentUrl: setCurrentUrl,
      inputUrl: inputUrl,
      setInputUrl: setInputUrl,
      history: history,
      setHistory: setHistory,
      historyIndex: historyIndex,
      setHistoryIndex: setHistoryIndex,
      loading: loading,
      setLoading: setLoading,
      privacySettings: privacySettings,
      setPrivacySettings: setPrivacySettings,
      searchEngine: searchEngine,
      setSearchEngine: setSearchEngine,
      showDownloadModal: showDownloadModal,
      setShowDownloadModal: setShowDownloadModal,
      pendingDownload: pendingDownload,
      setPendingDownload: setPendingDownload
    };
  };
  // @end:BrowserScreen-state

  // @section:BrowserScreen-handlers @depends:[BrowserScreen-state]
  const browserScreenHandlers = {
    isSearchQuery: function(input) {
      if (!input || input.trim() === '') return false;
      var trimmed = input.trim();
      if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return false;
      if (trimmed.indexOf('.') === -1) return true;
      if (trimmed.indexOf('/') !== -1 && trimmed.indexOf('/') < trimmed.indexOf('.')) return false;
      if (trimmed.split('.').length === 2 && trimmed.indexOf(' ') === -1) return false;
      if (trimmed.indexOf(' ') !== -1) return true;
      return false;
    },
    
    buildSearchUrl: function(query, searchEngine) {
      var encodedQuery = encodeURIComponent(query.trim());
      if (searchEngine === 'duckduckgo') {
        return 'https://www.duckduckgo.com/?q=' + encodedQuery;
      } else {
        return 'https://www.google.com/search?q=' + encodedQuery;
      }
    },
    
    normalizeUrl: function(url) {
      if (!url || url.trim() === '') return 'https://www.google.com';
      var trimmed = url.trim();
      if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
        if (browserScreenHandlers.isSearchQuery(trimmed)) {
          return null;
        }
        return 'https://' + trimmed;
      }
      return trimmed;
    },
    
    openUrl: function(url) {
      if (Platform.OS === 'web') {
        if (typeof window !== 'undefined' && window.open) {
          window.open(url, '_blank');
        }
      } else {
        var message = 'Web Viewer would load: ' + url;
        if (Platform.OS === 'web') {
          window.alert(message);
        } else {
          Alert.alert('Browser', message);
        }
      }
    },
    
    navigateToUrl: function(state, url) {
      if (!url || url.trim() === '') return;
      
      var finalUrl = url;
      
      if (browserScreenHandlers.isSearchQuery(url)) {
        finalUrl = browserScreenHandlers.buildSearchUrl(url, state.searchEngine);
      } else {
        var normalized = browserScreenHandlers.normalizeUrl(url);
        if (normalized) {
          finalUrl = normalized;
        } else {
          finalUrl = browserScreenHandlers.buildSearchUrl(url, state.searchEngine);
        }
      }
      
      state.setLoading(true);
      state.setCurrentUrl(finalUrl);
      state.setInputUrl(finalUrl);
      
      var newHistory = state.history.slice(0, state.historyIndex + 1);
      var isDuplicate = false;
      if (newHistory.length > 0 && newHistory[newHistory.length - 1].url === finalUrl) {
        isDuplicate = true;
      }
      
      if (!isDuplicate) {
        newHistory.push({
          url: finalUrl,
          timestamp: Date.now(),
          title: finalUrl
        });
        state.setHistory(newHistory);
        state.setHistoryIndex(newHistory.length - 1);
      }
      
      browserScreenHandlers.openUrl(finalUrl);
      
      setTimeout(function() {
        state.setLoading(false);
      }, 1000);
    },
    
    goBack: function(state) {
      if (state.historyIndex > 0) {
        var newIndex = state.historyIndex - 1;
        var previousUrl = state.history[newIndex].url;
        state.setHistoryIndex(newIndex);
        state.setCurrentUrl(previousUrl);
        state.setInputUrl(previousUrl);
        state.setLoading(true);
        browserScreenHandlers.openUrl(previousUrl);
        setTimeout(function() {
          state.setLoading(false);
        }, 500);
      }
    },
    
    goForward: function(state) {
      if (state.historyIndex < state.history.length - 1) {
        var newIndex = state.historyIndex + 1;
        var nextUrl = state.history[newIndex].url;
        state.setHistoryIndex(newIndex);
        state.setCurrentUrl(nextUrl);
        state.setInputUrl(nextUrl);
        state.setLoading(true);
        browserScreenHandlers.openUrl(nextUrl);
        setTimeout(function() {
          state.setLoading(false);
        }, 500);
      }
    },
    
    refresh: function(state) {
      state.setLoading(true);
      browserScreenHandlers.openUrl(state.currentUrl);
      setTimeout(function() {
        state.setLoading(false);
      }, 500);
    },
    
    goHome: function(state) {
      browserScreenHandlers.navigateToUrl(state, 'https://www.google.com');
    },
    
    handleDownloadRequest: function(state, filename, url) {
      state.setPendingDownload({
        filename: filename,
        url: url,
        timestamp: Date.now()
      });
      state.setShowDownloadModal(true);
    },
    
    confirmDownload: function(state) {
      if (state.pendingDownload) {
        var message = 'Download saved: ' + state.pendingDownload.filename + '\n\nOn Android, files are saved to Downloads folder.';
        if (Platform.OS === 'web') {
          window.alert(message);
        } else {
          Alert.alert('Download Complete', message);
        }
        state.setShowDownloadModal(false);
        state.setPendingDownload(null);
      }
    }
  };
  // @end:BrowserScreen-handlers

  // @section:BrowserScreen-AddressBar @depends:[styles]
  const renderAddressBar = function(state, handlers, theme) {
    return React.createElement(View, { 
      style: [styles.addressBarContainer, { backgroundColor: theme.colors.card }], 
      componentId: 'browser-address-bar-container' 
    },
      React.createElement(View, { style: styles.navigationButtons, componentId: 'browser-nav-buttons' },
        React.createElement(TouchableOpacity, {
          style: [styles.navButton, { opacity: state.historyIndex > 0 ? 1 : 0.3 }],
          onPress: function() { handlers.goBack(state); },
          disabled: state.historyIndex <= 0,
          componentId: 'browser-back-button'
        },
          React.createElement(MaterialIcons, { name: 'arrow-back', size: 20, color: theme.colors.textPrimary })
        ),
        React.createElement(TouchableOpacity, {
          style: [styles.navButton, { opacity: state.historyIndex < state.history.length - 1 ? 1 : 0.3 }],
          onPress: function() { handlers.goForward(state); },
          disabled: state.historyIndex >= state.history.length - 1,
          componentId: 'browser-forward-button'
        },
          React.createElement(MaterialIcons, { name: 'arrow-forward', size: 20, color: theme.colors.textPrimary })
        ),
        React.createElement(TouchableOpacity, {
          style: styles.navButton,
          onPress: function() { handlers.refresh(state); },
          componentId: 'browser-refresh-button'
        },
          React.createElement(MaterialIcons, { name: 'refresh', size: 20, color: theme.colors.textPrimary })
        ),
        React.createElement(TouchableOpacity, {
          style: styles.navButton,
          onPress: function() { handlers.goHome(state); },
          componentId: 'browser-home-button'
        },
          React.createElement(MaterialIcons, { name: 'home', size: 20, color: theme.colors.textPrimary })
        )
      ),
      React.createElement(View, { style: styles.addressInputContainer, componentId: 'browser-address-input-container' },
        React.createElement(MaterialIcons, { 
          name: 'lock', 
          size: 16, 
          color: theme.colors.success,
          style: styles.lockIcon
        }),
        React.createElement(TextInput, {
          style: [styles.addressInput, { 
            color: theme.colors.textPrimary,
            backgroundColor: theme.colors.background
          }],
          value: state.inputUrl,
          onChangeText: state.setInputUrl,
          onSubmitEditing: function() { 
            handlers.navigateToUrl(state, state.inputUrl); 
          },
          placeholder: 'Enter URL or search...',
          placeholderTextColor: theme.colors.textSecondary,
          autoCapitalize: 'none',
          autoCorrect: false,
          componentId: 'browser-address-input'
        })
      )
    );
  };
  // @end:BrowserScreen-AddressBar

  // @section:BrowserScreen-WebView @depends:[styles]
  const renderWebView = function(state, theme) {
    return React.createElement(View, { 
      style: [styles.webViewContainer, { backgroundColor: theme.colors.background }], 
      componentId: 'browser-webview-container' 
    },
      state.loading ? 
        React.createElement(ActivityIndicator, { 
          style: { flex: 1 }, 
          size: 'large', 
          color: theme.colors.accent,
          componentId: 'browser-loading-indicator' 
        }) :
        React.createElement(View, { 
          style: [styles.webViewPlaceholder, { backgroundColor: theme.colors.card }], 
          componentId: 'browser-webview-placeholder' 
        },
          React.createElement(View, { style: styles.webViewHeader, componentId: 'browser-webview-header' },
            React.createElement(MaterialIcons, { name: 'public', size: 32, color: theme.colors.accent }),
            React.createElement(Text, { 
              style: [styles.webViewTitle, { color: theme.colors.textPrimary }], 
              componentId: 'browser-webview-title' 
            }, 'WebFlow Browser Engine')
          ),
          React.createElement(Text, { 
            style: [styles.webViewUrl, { color: theme.colors.textSecondary }], 
            componentId: 'browser-webview-url',
            numberOfLines: 2
          }, state.currentUrl),
          React.createElement(View, { style: styles.privacyIndicators, componentId: 'browser-privacy-indicators' },
            state.privacySettings.adBlocker && 
              React.createElement(View, { style: [styles.privacyBadge, { backgroundColor: theme.colors.success }], componentId: 'browser-ad-blocker-badge' },
                React.createElement(MaterialIcons, { name: 'block', size: 12, color: '#FFFFFF' }),
                React.createElement(Text, { style: styles.privacyBadgeText, componentId: 'browser-ad-blocker-text' }, 'Ad Blocked')
              ),
            state.privacySettings.trackerBlocker && 
              React.createElement(View, { style: [styles.privacyBadge, { backgroundColor: theme.colors.warning }], componentId: 'browser-tracker-blocker-badge' },
                React.createElement(MaterialIcons, { name: 'security', size: 12, color: '#FFFFFF' }),
                React.createElement(Text, { style: styles.privacyBadgeText, componentId: 'browser-tracker-blocker-text' }, 'Tracker Blocked')
              )
          ),
          React.createElement(View, { style: styles.webViewFeatures, componentId: 'browser-webview-features' },
            React.createElement(View, { style: styles.featureBadge, componentId: 'feature-js' },
              React.createElement(MaterialIcons, { name: 'code', size: 14, color: theme.colors.accent }),
              React.createElement(Text, { style: [styles.featureBadgeText, { color: theme.colors.accent }], componentId: 'feature-js-text' }, 'JavaScript Enabled')
            ),
            React.createElement(View, { style: styles.featureBadge, componentId: 'feature-media' },
              React.createElement(MaterialIcons, { name: 'image', size: 14, color: theme.colors.accent }),
              React.createElement(Text, { style: [styles.featureBadgeText, { color: theme.colors.accent }], componentId: 'feature-media-text' }, 'Media & iFrames')
            ),
            React.createElement(View, { style: styles.featureBadge, componentId: 'feature-zoom' },
              React.createElement(MaterialIcons, { name: 'zoom-in', size: 14, color: theme.colors.accent }),
              React.createElement(Text, { style: [styles.featureBadgeText, { color: theme.colors.accent }], componentId: 'feature-zoom-text' }, 'Pinch Zoom')
            )
          ),
          React.createElement(Text, { 
            style: [styles.webViewDescription, { color: theme.colors.textSecondary }], 
            componentId: 'browser-webview-description' 
          }, Platform.OS === 'web' ? 'URLs will open in a new tab. Enter a URL or search query in the address bar and press Enter.' : 'Web Viewer configured for graphic design apps with full JavaScript, media support, and touch optimization. Downloads to device storage.')
        )
    );
  };
  // @end:BrowserScreen-WebView

  // @section:BrowserScreen-DownloadModal @depends:[styles]
  const renderDownloadModal = function(state, handlers, theme) {
    return React.createElement(Modal, {
      visible: state.showDownloadModal,
      transparent: true,
      animationType: 'fade',
      onRequestClose: function() { state.setShowDownloadModal(false); },
      componentId: 'browser-download-modal'
    },
      React.createElement(View, { style: styles.modalOverlay, componentId: 'download-modal-overlay' },
        React.createElement(View, { 
          style: [styles.modalContent, { backgroundColor: theme.colors.card }], 
          componentId: 'download-modal-content' 
        },
          React.createElement(View, { style: styles.modalHeader, componentId: 'download-modal-header' },
            React.createElement(MaterialIcons, { name: 'file-download', size: 28, color: theme.colors.accent }),
            React.createElement(Text, { 
              style: [styles.modalTitle, { color: theme.colors.textPrimary }], 
              componentId: 'download-modal-title' 
            }, 'Save Download')
          ),
          state.pendingDownload && 
            React.createElement(View, { style: styles.downloadDetails, componentId: 'download-details' },
              React.createElement(Text, { 
                style: [styles.downloadFilename, { color: theme.colors.textPrimary }], 
                componentId: 'download-filename',
                numberOfLines: 2
              }, state.pendingDownload.filename),
              React.createElement(Text, { 
                style: [styles.downloadSubtext, { color: theme.colors.textSecondary }], 
                componentId: 'download-subtext' 
              }, 'This file will be saved to your Downloads folder')
            ),
          React.createElement(View, { style: styles.modalButtons, componentId: 'download-modal-buttons' },
            React.createElement(TouchableOpacity, {
              style: [styles.modalButton, { backgroundColor: theme.colors.border }],
              onPress: function() { state.setShowDownloadModal(false); },
              componentId: 'download-cancel-button'
            },
              React.createElement(Text, { 
                style: [styles.modalButtonText, { color: theme.colors.textPrimary }], 
                componentId: 'download-cancel-text' 
              }, 'Cancel')
            ),
            React.createElement(TouchableOpacity, {
              style: [styles.modalButton, { backgroundColor: theme.colors.accent }],
              onPress: function() { handlers.confirmDownload(state); },
              componentId: 'download-confirm-button'
            },
              React.createElement(Text, { 
                style: [styles.modalButtonText, { color: '#FFFFFF' }], 
                componentId: 'download-confirm-text' 
              }, 'Save')
            )
          )
        )
      )
    );
  };
  // @end:BrowserScreen-DownloadModal

  // @section:BrowserScreen @depends:[BrowserScreen-state,BrowserScreen-handlers,BrowserScreen-AddressBar,BrowserScreen-WebView,BrowserScreen-DownloadModal,styles]
  const BrowserScreen = function() {
    const state = useBrowserScreenState();
    const handlers = browserScreenHandlers;
    
    return React.createElement(KeyboardAvoidingView, {
      style: { flex: 1 },
      behavior: Platform.OS === 'ios' ? 'padding' : (Platform.OS === 'web' ? undefined : 'height'),
      componentId: 'browser-keyboard-avoiding-view'
    },
      React.createElement(View, { 
        style: [styles.screenContainer, { backgroundColor: state.theme.colors.background }], 
        componentId: 'browser-screen' 
      },
        renderAddressBar(state, handlers, state.theme),
        renderWebView(state, state.theme),
        renderDownloadModal(state, handlers, state.theme)
      )
    );
  };
  // @end:BrowserScreen

  // @section:DownloadsScreen-state @depends:[ThemeContext]
  const useDownloadsScreenState = function() {
    const themeContext = useTheme();
    const theme = themeContext.theme;
    const downloadsState = useState([
      {
        id: '1',
        name: 'design-template.zip',
        url: 'https://example.com/design-template.zip',
        size: '2.4 MB',
        timestamp: Date.now() - 300000,
        type: 'zip'
      },
      {
        id: '2',
        name: 'spreadsheet-data.xlsx',
        url: 'https://example.com/spreadsheet-data.xlsx',
        size: '1.2 MB',
        timestamp: Date.now() - 600000,
        type: 'excel'
      },
      {
        id: '3',
        name: 'notes-export.pdf',
        url: 'https://example.com/notes-export.pdf',
        size: '856 KB',
        timestamp: Date.now() - 900000,
        type: 'pdf'
      }
    ]);
    const downloads = downloadsState[0];
    const setDownloads = downloadsState[1];
    
    return {
      theme: theme,
      downloads: downloads,
      setDownloads: setDownloads
    };
  };
  // @end:DownloadsScreen-state

  // @section:DownloadsScreen-handlers @depends:[DownloadsScreen-state]
  const downloadsScreenHandlers = {
    deleteDownload: function(state, downloadId) {
      var deleteAction = function() {
        state.setDownloads(function(prev) {
          return prev.filter(function(download) { return download.id !== downloadId; });
        });
      };
      
      if (Platform.OS === 'web') {
        if (window.confirm('Delete this download?')) {
          deleteAction();
        }
      } else {
        Alert.alert(
          'Delete Download',
          'Are you sure you want to delete this download?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: deleteAction }
          ]
        );
      }
    },
    
    openDownload: function(state, download) {
      var message = 'Opening ' + download.name;
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Open Download', message);
      }
    }
  };
  // @end:DownloadsScreen-handlers

  // @section:DownloadsScreen-ListItem @depends:[styles]
  const renderDownloadItem = function(item, state, handlers) {
    var getFileIcon = function(type) {
      switch (type) {
        case 'zip': return 'archive';
        case 'excel': return 'table-chart';
        case 'pdf': return 'picture-as-pdf';
        default: return 'insert-drive-file';
      }
    };
    
    var formatDate = function(timestamp) {
      var date = new Date(timestamp);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };
    
    return React.createElement(TouchableOpacity, {
      style: [styles.downloadItem, { backgroundColor: state.theme.colors.card }],
      onPress: function() { handlers.openDownload(state, item); },
      componentId: 'download-item-' + item.id
    },
      React.createElement(View, { style: styles.downloadItemContent, componentId: 'download-item-content-' + item.id },
        React.createElement(View, { style: styles.downloadItemIcon, componentId: 'download-item-icon-' + item.id },
          React.createElement(MaterialIcons, { 
            name: getFileIcon(item.type), 
            size: 32, 
            color: state.theme.colors.accent 
          })
        ),
        React.createElement(View, { style: styles.downloadItemInfo, componentId: 'download-item-info-' + item.id },
          React.createElement(Text, { 
            style: [styles.downloadItemName, { color: state.theme.colors.textPrimary }], 
            componentId: 'download-item-name-' + item.id 
          }, item.name),
          React.createElement(Text, { 
            style: [styles.downloadItemDetails, { color: state.theme.colors.textSecondary }], 
            componentId: 'download-item-details-' + item.id 
          }, item.size + ' • ' + formatDate(item.timestamp))
        ),
        React.createElement(TouchableOpacity, {
          style: styles.downloadItemDelete,
          onPress: function() { handlers.deleteDownload(state, item.id); },
          componentId: 'download-item-delete-' + item.id
        },
          React.createElement(MaterialIcons, { name: 'delete', size: 20, color: state.theme.colors.error })
        )
      )
    );
  };
  // @end:DownloadsScreen-ListItem

  // @section:DownloadsScreen @depends:[DownloadsScreen-state,DownloadsScreen-handlers,DownloadsScreen-ListItem,styles]
  const DownloadsScreen = function() {
    var state = useDownloadsScreenState();
    var handlers = downloadsScreenHandlers;
    
    return React.createElement(View, { 
      style: [styles.screenContainer, { backgroundColor: state.theme.colors.background }], 
      componentId: 'downloads-screen' 
    },
      React.createElement(View, { style: styles.headerContainer, componentId: 'downloads-header' },
        React.createElement(Text, { 
          style: [styles.screenTitle, { color: state.theme.colors.textPrimary }], 
          componentId: 'downloads-title' 
        }, 'Downloads'),
        React.createElement(Text, { 
          style: [styles.screenSubtitle, { color: state.theme.colors.textSecondary }], 
          componentId: 'downloads-subtitle' 
        }, state.downloads.length + ' files downloaded')
      ),
      React.createElement(FlatList, {
        data: state.downloads,
        keyExtractor: function(item) { return item.id; },
        renderItem: function(itemData) { 
          return renderDownloadItem(itemData.item, state, handlers); 
        },
        contentContainerStyle: { 
          paddingBottom: Platform.OS === 'web' ? 90 : 100,
          paddingHorizontal: 16
        },
        showsVerticalScrollIndicator: false,
        componentId: 'downloads-list'
      })
    );
  };
  // @end:DownloadsScreen

  // @section:HistoryScreen-state @depends:[ThemeContext]
  const useHistoryScreenState = function() {
    var themeContext = useTheme();
    var theme = themeContext.theme;
    var historyState = useState([
      {
        id: '1',
        url: 'https://canva.com',
        title: 'Canva - Design Tool',
        timestamp: Date.now() - 180000,
        favicon: 'design-services'
      },
      {
        id: '2',
        url: 'https://docs.google.com/spreadsheets',
        title: 'Google Sheets',
        timestamp: Date.now() - 420000,
        favicon: 'table-chart'
      },
      {
        id: '3',
        url: 'https://notion.so',
        title: 'Notion - Notes & Wiki',
        timestamp: Date.now() - 720000,
        favicon: 'note'
      },
      {
        id: '4',
        url: 'https://figma.com',
        title: 'Figma - Design Platform',
        timestamp: Date.now() - 1020000,
        favicon: 'brush'
      }
    ]);
    var history = historyState[0];
    var setHistory = historyState[1];
    
    return {
      theme: theme,
      history: history,
      setHistory: setHistory
    };
  };
  // @end:HistoryScreen-state

  // @section:HistoryScreen-handlers @depends:[HistoryScreen-state]
  const historyScreenHandlers = {
    visitUrl: function(state, historyItem) {
      var message = 'Navigating to ' + historyItem.url;
      if (Platform.OS === 'web') {
        window.alert(message);
      } else {
        Alert.alert('Navigate', message);
      }
    },
    
    deleteHistoryItem: function(state, itemId) {
      state.setHistory(function(prev) {
        return prev.filter(function(item) { return item.id !== itemId; });
      });
    },
    
    clearAllHistory: function(state) {
      var clearAction = function() {
        state.setHistory([]);
      };
      
      if (Platform.OS === 'web') {
        if (window.confirm('Clear all browsing history?')) {
          clearAction();
        }
      } else {
        Alert.alert(
          'Clear History',
          'Are you sure you want to clear all browsing history?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Clear', style: 'destructive', onPress: clearAction }
          ]
        );
      }
    }
  };
  // @end:HistoryScreen-handlers

  // @section:HistoryScreen-ListItem @depends:[styles]
  const renderHistoryItem = function(item, state, handlers) {
    var formatTimeAgo = function(timestamp) {
      var now = Date.now();
      var diff = now - timestamp;
      var minutes = Math.floor(diff / 60000);
      var hours = Math.floor(diff / 3600000);
      var days = Math.floor(diff / 86400000);
      
      if (minutes < 60) {
        return minutes + ' minutes ago';
      } else if (hours < 24) {
        return hours + ' hours ago';
      } else {
        return days + ' days ago';
      }
    };
    
    return React.createElement(TouchableOpacity, {
      style: [styles.historyItem, { backgroundColor: state.theme.colors.card }],
      onPress: function() { handlers.visitUrl(state, item); },
      componentId: 'history-item-' + item.id
    },
      React.createElement(View, { style: styles.historyItemContent, componentId: 'history-item-content-' + item.id },
        React.createElement(View, { style: styles.historyItemIcon, componentId: 'history-item-icon-' + item.id },
          React.createElement(MaterialIcons, { 
            name: item.favicon, 
            size: 24, 
            color: state.theme.colors.accent 
          })
        ),
        React.createElement(View, { style: styles.historyItemInfo, componentId: 'history-item-info-' + item.id },
          React.createElement(Text, { 
            style: [styles.historyItemTitle, { color: state.theme.colors.textPrimary }], 
            componentId: 'history-item-title-' + item.id 
          }, item.title),
          React.createElement(Text, { 
            style: [styles.historyItemUrl, { color: state.theme.colors.accent }], 
            componentId: 'history-item-url-' + item.id 
          }, item.url),
          React.createElement(Text, { 
            style: [styles.historyItemTime, { color: state.theme.colors.textSecondary }], 
            componentId: 'history-item-time-' + item.id 
          }, formatTimeAgo(item.timestamp))
        ),
        React.createElement(TouchableOpacity, {
          style: styles.historyItemDelete,
          onPress: function() { handlers.deleteHistoryItem(state, item.id); },
          componentId: 'history-item-delete-' + item.id
        },
          React.createElement(MaterialIcons, { name: 'close', size: 18, color: state.theme.colors.error })
        )
      )
    );
  };
  // @end:HistoryScreen-ListItem

  // @section:HistoryScreen @depends:[HistoryScreen-state,HistoryScreen-handlers,HistoryScreen-ListItem,styles]
  const HistoryScreen = function() {
    var state = useHistoryScreenState();
    var handlers = historyScreenHandlers;
    
    return React.createElement(View, { 
      style: [styles.screenContainer, { backgroundColor: state.theme.colors.background }], 
      componentId: 'history-screen' 
    },
      React.createElement(View, { style: styles.headerContainer, componentId: 'history-header' },
        React.createElement(View, { style: styles.headerTitleRow, componentId: 'history-header-row' },
          React.createElement(View, { componentId: 'history-title-container' },
            React.createElement(Text, { 
              style: [styles.screenTitle, { color: state.theme.colors.textPrimary }], 
              componentId: 'history-title' 
            }, 'History'),
            React.createElement(Text, { 
              style: [styles.screenSubtitle, { color: state.theme.colors.textSecondary }], 
              componentId: 'history-subtitle' 
            }, state.history.length + ' sites visited')
          ),
          React.createElement(TouchableOpacity, {
            style: [styles.clearButton, { backgroundColor: state.theme.colors.error }],
            onPress: function() { handlers.clearAllHistory(state); },
            componentId: 'history-clear-button'
          },
            React.createElement(MaterialIcons, { name: 'clear-all', size: 18, color: '#FFFFFF' }),
            React.createElement(Text, { 
              style: styles.clearButtonText, 
              componentId: 'history-clear-text' 
            }, 'Clear')
          )
        )
      ),
      React.createElement(FlatList, {
        data: state.history,
        keyExtractor: function(item) { return item.id; },
        renderItem: function(itemData) { 
          return renderHistoryItem(itemData.item, state, handlers); 
        },
        contentContainerStyle: { 
          paddingBottom: Platform.OS === 'web' ? 90 : 100,
          paddingHorizontal: 16
        },
        showsVerticalScrollIndicator: false,
        componentId: 'history-list'
      })
    );
  };
  // @end:HistoryScreen

  // @section:SettingsScreen-state @depends:[ThemeContext]
  const useSettingsScreenState = function() {
    var themeContext = useTheme();
    var theme = themeContext.theme;
    var darkMode = themeContext.darkMode;
    var toggleDarkMode = themeContext.toggleDarkMode;
    
    var privacySettingsState = useState({
      adBlocker: true,
      trackerBlocker: true,
      cookieBlocker: false,
      javascriptEnabled: true,
      imagesEnabled: true,
      popupBlocker: true
    });
    var privacySettings = privacySettingsState[0];
    var setPrivacySettings = privacySettingsState[1];
    
    var searchEngineState = useState('google');
    var searchEngine = searchEngineState[0];
    var setSearchEngine = searchEngineState[1];
    
    var googleDiagnosticsState = useState(false);
    var googleDiagnostics = googleDiagnosticsState[0];
    var setGoogleDiagnostics = googleDiagnosticsState[1];
    
    return {
      theme: theme,
      darkMode: darkMode,
      toggleDarkMode: toggleDarkMode,
      privacySettings: privacySettings,
      setPrivacySettings: setPrivacySettings,
      searchEngine: searchEngine,
      setSearchEngine: setSearchEngine,
      googleDiagnostics: googleDiagnostics,
      setGoogleDiagnostics: setGoogleDiagnostics
    };
  };
  // @end:SettingsScreen-state

  // @section:SettingsScreen-handlers @depends:[SettingsScreen-state]
  const settingsScreenHandlers = {
    togglePrivacySetting: function(state, settingKey) {
      state.setPrivacySettings(function(prev) {
        var newSettings = {};
        Object.keys(prev).forEach(function(key) {
          newSettings[key] = prev[key];
        });
        newSettings[settingKey] = !prev[settingKey];
        return newSettings;
      });
    },
    
    toggleSearchEngine: function(state) {
      state.setSearchEngine(state.searchEngine === 'google' ? 'duckduckgo' : 'google');
    },
    
    toggleGoogleDiagnostics: function(state) {
      state.setGoogleDiagnostics(function(prev) { return !prev; });
    },
    
    resetSettings: function(state) {
      var resetAction = function() {
        state.setPrivacySettings({
          adBlocker: true,
          trackerBlocker: true,
          cookieBlocker: false,
          javascriptEnabled: true,
          imagesEnabled: true,
          popupBlocker: true
        });
        state.setSearchEngine('google');
        state.setGoogleDiagnostics(false);
      };
      
      if (Platform.OS === 'web') {
        if (window.confirm('Reset all settings to defaults?')) {
          resetAction();
        }
      } else {
        Alert.alert(
          'Reset Settings',
          'Reset all settings to default values?',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Reset', style: 'destructive', onPress: resetAction }
          ]
        );
      }
    }
  };
  // @end:SettingsScreen-handlers

  // @section:SettingsScreen-ToggleItem @depends:[styles]
  const renderToggleItem = function(title, description, value, onToggle, icon, state) {
    return React.createElement(TouchableOpacity, {
      style: [styles.settingItem, { backgroundColor: state.theme.colors.card }],
      onPress: onToggle,
      componentId: 'setting-item-' + title.toLowerCase().replace(/\s+/g, '-')
    },
      React.createElement(View, { style: styles.settingItemContent, componentId: 'setting-item-content' },
        React.createElement(MaterialIcons, { 
          name: icon, 
          size: 24, 
          color: state.theme.colors.accent,
          style: styles.settingItemIcon
        }),
        React.createElement(View, { style: styles.settingItemText, componentId: 'setting-item-text' },
          React.createElement(Text, { 
            style: [styles.settingItemTitle, { color: state.theme.colors.textPrimary }], 
            componentId: 'setting-item-title' 
          }, title),
          React.createElement(Text, { 
            style: [styles.settingItemDescription, { color: state.theme.colors.textSecondary }], 
            componentId: 'setting-item-description' 
          }, description)
        ),
        React.createElement(View, { 
          style: [styles.toggle, { 
            backgroundColor: value ? state.theme.colors.accent : state.theme.colors.border 
          }], 
          componentId: 'setting-toggle' 
        },
          React.createElement(View, { 
            style: [styles.toggleThumb, { 
              backgroundColor: '#FFFFFF',
              transform: [{ translateX: value ? 20 : 2 }]
            }], 
            componentId: 'setting-toggle-thumb' 
          })
        )
      )
    );
  };
  // @end:SettingsScreen-ToggleItem

  // @section:SettingsScreen-SearchEngineSelector @depends:[styles]
  const renderSearchEngineSelector = function(state, handlers) {
    return React.createElement(View, { style: styles.searchEngineContainer, componentId: 'search-engine-container' },
      React.createElement(Text, { 
        style: [styles.searchEngineLabel, { color: state.theme.colors.textPrimary }], 
        componentId: 'search-engine-label' 
      }, 'Default Search Engine'),
      React.createElement(View, { style: styles.searchEngineButtons, componentId: 'search-engine-buttons' },
        React.createElement(TouchableOpacity, {
          style: [styles.searchEngineButton, { 
            backgroundColor: state.searchEngine === 'google' ? state.theme.colors.accent : state.theme.colors.card,
            borderColor: state.theme.colors.border,
            borderWidth: 1
          }],
          onPress: function() { state.setSearchEngine('google'); },
          componentId: 'search-engine-google-button'
        },
          React.createElement(MaterialIcons, { 
            name: 'search', 
            size: 20, 
            color: state.searchEngine === 'google' ? '#FFFFFF' : state.theme.colors.textPrimary 
          }),
          React.createElement(Text, { 
            style: [styles.searchEngineButtonText, { 
              color: state.searchEngine === 'google' ? '#FFFFFF' : state.theme.colors.textPrimary 
            }], 
            componentId: 'search-engine-google-text' 
          }, 'Google')
        ),
        React.createElement(TouchableOpacity, {
          style: [styles.searchEngineButton, { 
            backgroundColor: state.searchEngine === 'duckduckgo' ? state.theme.colors.accent : state.theme.colors.card,
            borderColor: state.theme.colors.border,
            borderWidth: 1
          }],
          onPress: function() { state.setSearchEngine('duckduckgo'); },
          componentId: 'search-engine-duckduckgo-button'
        },
          React.createElement(MaterialIcons, { 
            name: 'search', 
            size: 20, 
            color: state.searchEngine === 'duckduckgo' ? '#FFFFFF' : state.theme.colors.textPrimary 
          }),
          React.createElement(Text, { 
            style: [styles.searchEngineButtonText, { 
              color: state.searchEngine === 'duckduckgo' ? '#FFFFFF' : state.theme.colors.textPrimary 
            }], 
            componentId: 'search-engine-duckduckgo-text' 
          }, 'DuckDuckGo')
        )
      )
    );
  };
  // @end:SettingsScreen-SearchEngineSelector

  // @section:SettingsScreen @depends:[SettingsScreen-state,SettingsScreen-handlers,SettingsScreen-ToggleItem,SettingsScreen-SearchEngineSelector,styles]
  const SettingsScreen = function() {
    var state = useSettingsScreenState();
    var handlers = settingsScreenHandlers;
    
    return React.createElement(ScrollView, { 
      style: [styles.screenContainer, { backgroundColor: state.theme.colors.background }], 
      contentContainerStyle: { paddingBottom: Platform.OS === 'web' ? 90 : 100 },
      componentId: 'settings-screen' 
    },
      React.createElement(View, { style: styles.headerContainer, componentId: 'settings-header' },
        React.createElement(Text, { 
          style: [styles.screenTitle, { color: state.theme.colors.textPrimary }], 
          componentId: 'settings-title' 
        }, 'Settings'),
        React.createElement(Text, { 
          style: [styles.screenSubtitle, { color: state.theme.colors.textSecondary }], 
          componentId: 'settings-subtitle' 
        }, 'Privacy and browsing preferences')
      ),
      
      React.createElement(View, { style: styles.settingsSection, componentId: 'settings-search-section' },
        React.createElement(Text, { 
          style: [styles.sectionTitle, { color: state.theme.colors.textPrimary }], 
          componentId: 'settings-search-title' 
        }, 'Search Settings'),
        renderSearchEngineSelector(state, handlers),
        renderToggleItem(
          'Google Usage Diagnostics',
          'Help improve Google by sending usage data',
          state.googleDiagnostics,
          function() { handlers.toggleGoogleDiagnostics(state); },
          'assessment',
          state
        )
      ),
      
      React.createElement(View, { style: styles.settingsSection, componentId: 'settings-privacy-section' },
        React.createElement(Text, { 
          style: [styles.sectionTitle, { color: state.theme.colors.textPrimary }], 
          componentId: 'settings-privacy-title' 
        }, 'Privacy & Security'),
        renderToggleItem(
          'Ad Blocker',
          'Block advertisements and promotional content',
          state.privacySettings.adBlocker,
          function() { handlers.togglePrivacySetting(state, 'adBlocker'); },
          'block',
          state
        ),
        renderToggleItem(
          'Tracker Blocker',
          'Prevent websites from tracking your activity',
          state.privacySettings.trackerBlocker,
          function() { handlers.togglePrivacySetting(state, 'trackerBlocker'); },
          'security',
          state
        ),
        renderToggleItem(
          'Cookie Blocker',
          'Block third-party cookies and tracking pixels',
          state.privacySettings.cookieBlocker,
          function() { handlers.togglePrivacySetting(state, 'cookieBlocker'); },
          'cookie',
          state
        ),
        renderToggleItem(
          'Popup Blocker',
          'Block popup windows and overlays',
          state.privacySettings.popupBlocker,
          function() { handlers.togglePrivacySetting(state, 'popupBlocker'); },
          'tab',
          state
        )
      ),
      
      React.createElement(View, { style: styles.settingsSection, componentId: 'settings-content-section' },
        React.createElement(Text, { 
          style: [styles.sectionTitle, { color: state.theme.colors.textPrimary }], 
          componentId: 'settings-content-title' 
        }, 'Content Settings'),
        renderToggleItem(
          'JavaScript',
          'Enable JavaScript for interactive web applications',
          state.privacySettings.javascriptEnabled,
          function() { handlers.togglePrivacySetting(state, 'javascriptEnabled'); },
          'code',
          state
        ),
        renderToggleItem(
          'Images',
          'Load and display images on web pages',
          state.privacySettings.imagesEnabled,
          function() { handlers.togglePrivacySetting(state, 'imagesEnabled'); },
          'image',
          state
        )
      ),
      
      React.createElement(View, { style: styles.settingsSection, componentId: 'settings-appearance-section' },
        React.createElement(Text, { 
          style: [styles.sectionTitle, { color: state.theme.colors.textPrimary }], 
          componentId: 'settings-appearance-title' 
        }, 'Appearance'),
        renderToggleItem(
          'Dark Mode',
          'Use dark theme for reduced eye strain',
          state.darkMode,
          state.toggleDarkMode,
          'dark-mode',
          state
        )
      ),
      
      React.createElement(View, { style: styles.settingsSection, componentId: 'settings-actions-section' },
        React.createElement(TouchableOpacity, {
          style: [styles.resetButton, { backgroundColor: state.theme.colors.error }],
          onPress: function() { handlers.resetSettings(state); },
          componentId: 'settings-reset-button'
        },
          React.createElement(MaterialIcons, { name: 'restore', size: 20, color: '#FFFFFF' }),
          React.createElement(Text, { style: styles.resetButtonText, componentId: 'settings-reset-text' }, 'Reset to Defaults')
        )
      )
    );
  };
  // @end:SettingsScreen

  // @section:TabNavigator @depends:[BrowserScreen,DownloadsScreen,HistoryScreen,SettingsScreen,navigation-setup,styles]
  const TabNavigator = function() {
    var themeContext = useTheme();
    var theme = themeContext.theme;
    
    return React.createElement(View, { 
      style: { flex: 1, width: '100%', height: '100%', overflow: 'hidden' }, 
      componentId: 'tab-navigator-container' 
    },
      React.createElement(Tab.Navigator, {
        screenOptions: function(route) {
          var routeName = route.route.name;
          var iconName;
          
          switch (routeName) {
            case 'Browser':
              iconName = 'public';
              break;
            case 'Downloads':
              iconName = 'file-download';
              break;
            case 'History':
              iconName = 'history';
              break;
            case 'Settings':
              iconName = 'settings';
              break;
            default:
              iconName = 'circle';
          }
          
          return {
            headerShown: false,
            tabBarIcon: function(props) {
              return React.createElement(MaterialIcons, {
                name: iconName,
                size: 24,
                color: props.focused ? theme.colors.accent : theme.colors.textSecondary
              });
            },
            tabBarActiveTintColor: theme.colors.accent,
            tabBarInactiveTintColor: theme.colors.textSecondary,
            tabBarStyle: {
              backgroundColor: theme.colors.card,
              borderTopWidth: 1,
              borderTopColor: theme.colors.border,
              position: 'absolute',
              bottom: 0,
              height: Platform.OS === 'web' ? 60 : 70,
              paddingBottom: Platform.OS === 'web' ? 8 : 20
            },
            tabBarLabelStyle: {
              fontSize: 12,
              marginTop: -2
            }
          };
        }
      },
        React.createElement(Tab.Screen, {
          name: 'Browser',
          component: BrowserScreen,
          options: { tabBarLabel: 'Browser' }
        }),
        React.createElement(Tab.Screen, {
          name: 'Downloads',
          component: DownloadsScreen,
          options: { tabBarLabel: 'Downloads' }
        }),
        React.createElement(Tab.Screen, {
          name: 'History',
          component: HistoryScreen,
          options: { tabBarLabel: 'History' }
        }),
        React.createElement(Tab.Screen, {
          name: 'Settings',
          component: SettingsScreen,
          options: { tabBarLabel: 'Settings' }
        })
      )
    );
  };
  // @end:TabNavigator

  // @section:styles @depends:[theme]
  const styles = StyleSheet.create({
    screenContainer: {
      flex: 1,
      width: '100%',
      height: '100%'
    },
    headerContainer: {
      padding: 16,
      paddingTop: Platform.OS === 'web' ? 16 : 40
    },
    headerTitleRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start'
    },
    screenTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      marginBottom: 4
    },
    screenSubtitle: {
      fontSize: 16,
      opacity: 0.7
    },
    clearButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      gap: 4
    },
    clearButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600'
    },
    
    addressBarContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 8,
      paddingTop: Platform.OS === 'web' ? 8 : 40,
      gap: 8,
      borderBottomWidth: 1,
      borderBottomColor: '#E5E7EB'
    },
    navigationButtons: {
      flexDirection: 'row',
      gap: 4
    },
    navButton: {
      padding: 8,
      borderRadius: 8
    },
    addressInputContainer: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#E5E7EB',
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 8,
      gap: 8
    },
    lockIcon: {
      opacity: 0.7
    },
    addressInput: {
      flex: 1,
      fontSize: 16,
      padding: 0
    },
    webViewContainer: {
      flex: 1
    },
    webViewPlaceholder: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20
    },
    webViewHeader: {
      alignItems: 'center',
      marginBottom: 16
    },
    webViewTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      marginTop: 8
    },
    webViewUrl: {
      fontSize: 14,
      textAlign: 'center',
      marginBottom: 20
    },
    webViewDescription: {
      fontSize: 14,
      textAlign: 'center',
      lineHeight: 20,
      marginTop: 20
    },
    webViewFeatures: {
      flexDirection: 'row',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 16
    },
    featureBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      backgroundColor: 'rgba(59, 130, 246, 0.1)',
      gap: 4
    },
    featureBadgeText: {
      fontSize: 11,
      fontWeight: '600'
    },
    privacyIndicators: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 20
    },
    privacyBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      gap: 4
    },
    privacyBadgeText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '600'
    },
    
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20
    },
    modalContent: {
      borderRadius: 16,
      padding: 24,
      width: '100%',
      maxWidth: 400,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8
    },
    modalHeader: {
      alignItems: 'center',
      marginBottom: 20
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: '600',
      marginTop: 12
    },
    downloadDetails: {
      marginBottom: 24,
      paddingHorizontal: 12
    },
    downloadFilename: {
      fontSize: 16,
      fontWeight: '500',
      marginBottom: 8,
      textAlign: 'center'
    },
    downloadSubtext: {
      fontSize: 14,
      textAlign: 'center'
    },
    modalButtons: {
      flexDirection: 'row',
      gap: 12
    },
    modalButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center'
    },
    modalButtonText: {
      fontSize: 16,
      fontWeight: '600'
    },
    
    downloadItem: {
      padding: 16,
      borderRadius: 12,
      marginBottom: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2
    },
    downloadItemContent: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    downloadItemIcon: {
      marginRight: 12
    },
    downloadItemInfo: {
      flex: 1
    },
    downloadItemName: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 4
    },
    downloadItemDetails: {
      fontSize: 14,
      opacity: 0.7
    },
    downloadItemDelete: {
      padding: 8,
      borderRadius: 8
    },
    
    historyItem: {
      padding: 16,
      borderRadius: 12,
      marginBottom: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2
    },
    historyItemContent: {
      flexDirection: 'row',
      alignItems: 'flex-start'
    },
    historyItemIcon: {
      marginRight: 12,
      marginTop: 2
    },
    historyItemInfo: {
      flex: 1
    },
    historyItemTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2
    },
    historyItemUrl: {
      fontSize: 14,
      marginBottom: 4
    },
    historyItemTime: {
      fontSize: 12,
      opacity: 0.7
    },
    historyItemDelete: {
      padding: 6,
      borderRadius: 6
    },
    
    settingsSection: {
      paddingHorizontal: 16,
      marginBottom: 24
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 12
    },
    searchEngineContainer: {
      marginBottom: 16
    },
    searchEngineLabel: {
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 12
    },
    searchEngineButtons: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 12
    },
    searchEngineButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      gap: 6
    },
    searchEngineButtonText: {
      fontSize: 14,
      fontWeight: '600'
    },
    settingItem: {
      padding: 16,
      borderRadius: 12,
      marginBottom: 8,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2
    },
    settingItemContent: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    settingItemIcon: {
      marginRight: 12
    },
    settingItemText: {
      flex: 1
    },
    settingItemTitle: {
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 2
    },
    settingItemDescription: {
      fontSize: 14,
      opacity: 0.7
    },
    toggle: {
      width: 44,
      height: 24,
      borderRadius: 12,
      justifyContent: 'center',
      position: 'relative'
    },
    toggleThumb: {
      width: 20,
      height: 20,
      borderRadius: 10,
      position: 'absolute'
    },
    resetButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 16,
      borderRadius: 12,
      gap: 8
    },
    resetButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '600'
    }
  });
  // @end:styles

  // @section:return @depends:[ThemeProvider,TabNavigator]
  return React.createElement(ThemeProvider, null,
    React.createElement(View, { style: { flex: 1, width: '100%', height: '100%' }, componentId: 'app-root' },
      React.createElement(StatusBar, { barStyle: 'dark-content' }),
      React.createElement(TabNavigator)
    )
  );
  // @end:return
};
return ComponentFunction;