import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Alert, Image, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type ItemType = 'device' | 'folder';

interface Item {
  id: string;
  name: string;
  type: ItemType;
  parentId: string | null;
}

interface SelectedItem {
  id: string;
  type: ItemType;
  name: string;
}

export interface FolderViewProps {
  currentParentId: string | null;
}

export function FolderView({ currentParentId }: FolderViewProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [confirmDeleteModalVisible, setConfirmDeleteModalVisible] = useState(false);
  const [movePickerVisible, setMovePickerVisible] = useState(false);
  const [currentMoveParentId, setCurrentMoveParentId] = useState<string | null>(null);
  const [movePath, setMovePath] = useState<{ id: string | null; name: string }[]>([]);
  const [folderName, setFolderName] = useState('');
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null);
  const [selectedToMove, setSelectedToMove] = useState<Item | null>(null);
  const [isRename, setIsRename] = useState(false);
  const router = useRouter();

  const loadData = useCallback(async () => {
    try {
      let allItems: Item[] = [];
      const storedItems = await AsyncStorage.getItem('items');
      if (storedItems) {
        allItems = JSON.parse(storedItems);
      }

      // Always check for new devices in the old 'pairedLights' key
      const storedLights = await AsyncStorage.getItem('pairedLights');
      if (storedLights) {
        const oldLights = JSON.parse(storedLights);
        const newDevices: Item[] = oldLights
          .filter((l: any) => !allItems.some(item => item.id === l.id && item.type === 'device'))
          .map((l: any) => ({
            id: l.id,
            name: l.name,
            type: 'device' as const,
            parentId: null,
          }));

        if (newDevices.length > 0) {
          allItems = [...allItems, ...newDevices];
          await AsyncStorage.setItem('items', JSON.stringify(allItems));
          await AsyncStorage.removeItem('pairedLights');
        }
      }

      // Also check for old folders
      const storedFolders = await AsyncStorage.getItem('folders');
      if (storedFolders) {
        const oldFolders = JSON.parse(storedFolders);
        const newFolders: Item[] = oldFolders
          .filter((f: any) => !allItems.some(item => item.id === f.id && item.type === 'folder'))
          .map((f: any) => ({
            id: f.id,
            name: f.name,
            type: 'folder' as const,
            parentId: null,
          }));

        if (newFolders.length > 0) {
          allItems = [...allItems, ...newFolders];
          await AsyncStorage.setItem('items', JSON.stringify(allItems));
          await AsyncStorage.removeItem('folders');
        }
      }

      setItems(allItems);
    } catch (e) {
      console.error('Error loading data:', e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const goToSelectType = () => {
    router.push('./organization-app/(org-systems)/(new-device-installation)/type-select');
  };

  const openCreateFolderModal = () => {
    setIsRename(false);
    setFolderName('New Folder');
    setModalVisible(true);
  };

  const openRenameModal = () => {
    setIsRename(true);
    if (selectedItem) setFolderName(selectedItem.name);
    setModalVisible(true);
  };

  const saveFolder = async () => {
    if (!folderName.trim()) {
      Alert.alert('Error', 'Name cannot be empty');
      return;
    }

    let updatedItems: Item[];
    if (isRename && selectedItem) {
      updatedItems = items.map(i => i.id === selectedItem.id ? { ...i, name: folderName.trim() } : i);
    } else {
      const newFolder: Item = {
        id: Date.now().toString(),
        name: folderName.trim(),
        type: 'folder',
        parentId: currentParentId,
      };
      updatedItems = [...items, newFolder];
    }

    setItems(updatedItems);
    await AsyncStorage.setItem('items', JSON.stringify(updatedItems));
    setModalVisible(false);
    setFolderName('');
    setIsRename(false);
    setSelectedItem(null);
  };

  const cancelFolder = () => {
    setModalVisible(false);
    setFolderName('');
    setIsRename(false);
  };

  const openMenu = (id: string, type: ItemType, name: string) => {
    setSelectedItem({ id, type, name });
    setMenuVisible(true);
  };

  const handleRename = () => {
    setMenuVisible(false);
    openRenameModal();
  };

  const handleDelete = () => {
    setMenuVisible(false);
    setDeleteModalVisible(true);
  };

  const handleFirstDeletePress = () => {
    setDeleteModalVisible(false);

    if (selectedItem?.type === 'folder') {
      const hasChildren = items.some(i => i.parentId === selectedItem.id);
      if (hasChildren) {
        setConfirmDeleteModalVisible(true);
        return;
      }
    }

    performDelete();
  };

  const performDelete = async () => {
    if (!selectedItem) return;

    let idsToDelete = [selectedItem.id];
    if (selectedItem.type === 'folder') {
      let index = 0;
      while (index < idsToDelete.length) {
        const id = idsToDelete[index];
        const children = items.filter(i => i.parentId === id);
        idsToDelete.push(...children.map(c => c.id));
        index++;
      }
    }

    const updatedItems = items.filter(i => !idsToDelete.includes(i.id));
    setItems(updatedItems);
    await AsyncStorage.setItem('items', JSON.stringify(updatedItems));

    setConfirmDeleteModalVisible(false);
    setSelectedItem(null);
  };

  const openMovePicker = () => {
    if (!selectedItem) return;
    const item = items.find(i => i.id === selectedItem.id);
    if (item) {
      setSelectedToMove(item);
      setCurrentMoveParentId(null);
      setMovePath([{ id: null, name: 'Home' }]);
      setMovePickerVisible(true);
    }
    setMenuVisible(false);
  };

  const navigateToFolderInPicker = (folderId: string, folderName: string) => {
    setCurrentMoveParentId(folderId);
    setMovePath([...movePath, { id: folderId, name: folderName }]);
  };

  const goBackInPicker = () => {
    if (movePath.length > 1) {
      const newPath = movePath.slice(0, -1);
      setMovePath(newPath);
      setCurrentMoveParentId(newPath[newPath.length - 1].id);
    }
  };

  const confirmMoveHere = async () => {
    if (!selectedToMove) return;

    const target = currentMoveParentId;

    if (target === selectedToMove.parentId) {
      Alert.alert('Info', 'Item is already in this folder.');
      setMovePickerVisible(false);
      return;
    }

    if (selectedToMove.type === 'folder' && isDescendant(selectedToMove.id, target)) {
      Alert.alert('Error', 'Cannot move folder into itself or a subfolder.');
      return;
    }

    const updated = items.map(i =>
      i.id === selectedToMove.id ? { ...i, parentId: target } : i
    );
    setItems(updated);
    await AsyncStorage.setItem('items', JSON.stringify(updated));

    setMovePickerVisible(false);
    setSelectedToMove(null);
    setSelectedItem(null);
  };

  const isDescendant = (anc: string, cand: string | null): boolean => {
    let cur = cand;
    while (cur) {
      if (cur === anc) return true;
      const p = items.find(i => i.id === cur);
      cur = p?.parentId ?? null;
    }
    return false;
  };

  const handleShare = () => {
    setMenuVisible(false);
    Alert.alert('Share', 'Coming soon!');
  };

  // Breadcrumb Builder for main screen
  const buildBreadcrumb = (): { id: string | null; name: string }[] => {
    const crumbs: { id: string | null; name: string }[] = [];
    let current: string | null = currentParentId;

    while (current !== null) {
      const folder = items.find(i => i.id === current);
      if (folder) {
        crumbs.unshift({ id: current, name: folder.name });
        current = folder.parentId;
      } else {
        break;
      }
    }

    crumbs.unshift({ id: null, name: 'My Systems' });
    return crumbs;
  };

  const breadcrumbs = buildBreadcrumb();

  const renderTopButtons = () => (
    <View style={styles.topButtonsContainer}>
      <TouchableOpacity style={styles.addButton} onPress={goToSelectType}>
        <Text style={styles.addButtonText}>+ New Device or Installation</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.createFolderButton} onPress={openCreateFolderModal}>
        <Text style={styles.createFolderText}>Create Folder</Text>
      </TouchableOpacity>
    </View>
  );

  const folders = items.filter(i => i.type === 'folder' && i.parentId === currentParentId);
  const devices = items.filter(i => i.type === 'device' && i.parentId === currentParentId);
  const empty = folders.length === 0 && devices.length === 0;

  // Folders for move picker
  const currentFoldersInPicker = items
    .filter(i => i.type === 'folder' && i.parentId === currentMoveParentId)
    .sort((a, b) => a.name.localeCompare(b.name));

  const renderItem = (item: Item) => {
    return (
      <View
        key={item.id}
        style={[
          item.type === 'folder' ? styles.folderCard : styles.deviceCard,
        ]}
      >
        <View style={styles.cardContent}>
          {item.type === 'folder' ? (
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => router.push({
                pathname: './organization-app/(org-systems)/[folderId]',
                params: {
                  folderId: item.id,
                  folderName: item.name,
                }
              })}
            >
              <Text style={styles.folderName}>{item.name}</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: './detail', params: { id: item.id } })}
            >
              <Text style={styles.deviceName}>{item.name || 'Unnamed Light'}</Text>
              <Text style={styles.deviceId}>{item.id.slice(0, 8)}...</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => openMenu(item.id, item.type, item.name)}
            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
          >
            <Text style={styles.dots}>⋮</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.container}>
        {/* Breadcrumbs - only when inside folder */}
        {currentParentId !== null && (
          <View style={styles.breadcrumbContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {breadcrumbs.map((crumb, index) => (
                <View key={crumb.id ?? 'root'} style={styles.breadcrumbItem}>
                  <TouchableOpacity
                    onPress={() => {
                      if (crumb.id === null) {
                        router.replace({
                          pathname: './organization-app/(org-systems)',
                        });
                      } else {
                        router.push({
                          pathname: './organization-app/(org-systems)/[folderId]',
                          params: {
                            folderId: crumb.id!,
                            folderName: crumb.name,
                          },
                        });
                      }
                    }}
                    disabled={crumb.id === currentParentId}
                  >
                    <Text style={[
                      styles.breadcrumbText,
                      crumb.id === currentParentId && styles.breadcrumbCurrent
                    ]}>
                      {crumb.name}
                    </Text>
                  </TouchableOpacity>
                  {index < breadcrumbs.length - 1 && (
                    <Text style={styles.breadcrumbSeparator}> › </Text>
                  )}
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {renderTopButtons()}

        {/* MAIN CONTENT */}
        <ScrollView style={{ flex: 1 }}>
          {empty ? (
            <View style={styles.emptyContentCentered}>
              <Image source={require('@/assets/images/search-icon1.png')} style={styles.searchIconImage} resizeMode="contain" />
              <Text style={styles.emptyTitle}>No Items Yet</Text>
              <Text style={styles.emptySubtitle}>
                Add your first device or create a folder to get started
              </Text>
            </View>
          ) : (
            <>
              {folders.length > 0 && (
                <View style={styles.foldersContainer}>
                  <Text style={styles.sectionTitle}>Folders</Text>
                  {folders.map(renderItem)}
                </View>
              )}

              {devices.length > 0 && (
                <View style={styles.devicesContainer}>
                  <Text style={styles.sectionTitle}>Devices</Text>
                  {devices.map(renderItem)}
                </View>
              )}
            </>
          )}
        </ScrollView>

        {/* All modals */}
        <Modal animationType="fade" transparent visible={modalVisible} onRequestClose={cancelFolder}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>{isRename ? 'Rename' : 'Create Folder'}</Text>
              <TextInput style={styles.modalInput} value={folderName} onChangeText={setFolderName} placeholder="Enter name" autoFocus />
              <View style={styles.modalButtonsRow}>
                <TouchableOpacity style={styles.modalCancelButton} onPress={cancelFolder}><Text style={styles.modalButtonText}>Cancel</Text></TouchableOpacity>
                <TouchableOpacity style={styles.modalSaveButton} onPress={saveFolder}><Text style={styles.modalButtonText}>Save</Text></TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal animationType="fade" transparent visible={deleteModalVisible} onRequestClose={() => setDeleteModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Delete Item</Text>
              <Text style={styles.modalText}>
                Are you sure you want to delete this {selectedItem?.type}?
              </Text>
              <View style={styles.modalButtonsRow}>
                <TouchableOpacity style={styles.modalCancelButton} onPress={() => setDeleteModalVisible(false)}>
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalDeleteButton} onPress={handleFirstDeletePress}>
                  <Text style={styles.modalButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal animationType="fade" transparent visible={confirmDeleteModalVisible} onRequestClose={() => setConfirmDeleteModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Confirm Deletion</Text>
              <Text style={styles.modalText}>
                This folder contains items. Are you sure you want to delete?
              </Text>
              <View style={styles.modalButtonsRow}>
                <TouchableOpacity style={styles.modalCancelButton} onPress={() => setConfirmDeleteModalVisible(false)}>
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.modalDeleteButton} onPress={performDelete}>
                  <Text style={styles.modalButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal animationType="fade" transparent visible={menuVisible} onRequestClose={() => setMenuVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.menuModalContent}>
              <TouchableOpacity style={styles.menuItem} onPress={handleRename}><Text style={styles.menuItemText}>Rename</Text></TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={handleDelete}><Text style={styles.menuItemText}>Delete</Text></TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={openMovePicker}><Text style={styles.menuItemText}>Move</Text></TouchableOpacity>
              <TouchableOpacity style={styles.menuItem} onPress={handleShare}><Text style={styles.menuItemText}>Share</Text></TouchableOpacity>
              <TouchableOpacity style={styles.menuCancel} onPress={() => setMenuVisible(false)}><Text style={styles.menuCancelText}>Cancel</Text></TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal
          animationType="slide"
          transparent={true}
          visible={movePickerVisible}
          onRequestClose={() => setMovePickerVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.movePickerContent}>
              <Text style={styles.modalTitle}>Move "{selectedItem?.name}" to...</Text>

              <View style={styles.movePathContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {movePath.map((crumb, index) => (
                    <View key={crumb.id ?? 'root'} style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <TouchableOpacity
                        onPress={() => {
                          if (index < movePath.length - 1) {
                            const newPath = movePath.slice(0, index + 1);
                            setMovePath(newPath);
                            setCurrentMoveParentId(crumb.id);
                          }
                        }}
                      >
                        <Text style={[
                          styles.movePathText,
                          index === movePath.length - 1 && styles.movePathCurrent
                        ]}>
                          {crumb.name}
                        </Text>
                      </TouchableOpacity>
                      {index < movePath.length - 1 && <Text style={styles.breadcrumbSeparator}> › </Text>}
                    </View>
                  ))}
                </ScrollView>
              </View>

              <TouchableOpacity style={styles.moveHereButton} onPress={confirmMoveHere}>
                <Text style={styles.moveHereText}>Move here</Text>
              </TouchableOpacity>

              <ScrollView style={{ width: '100%', maxHeight: 300 }}>
                {currentFoldersInPicker.length === 0 ? (
                  <Text style={styles.emptyFolderText}>No subfolders</Text>
                ) : (
                  currentFoldersInPicker.map(folder => (
                    <TouchableOpacity
                      key={folder.id}
                      style={styles.pickerFolderItem}
                      onPress={() => navigateToFolderInPicker(folder.id, folder.name)}
                    >
                      <Text style={styles.pickerFolderName}>{folder.name}</Text>
                      <Text style={styles.pickerArrow}>›</Text>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>

              <View style={styles.modalButtonsRow}>
                {movePath.length > 1 && (
                  <TouchableOpacity style={styles.modalCancelButton} onPress={goBackInPicker}>
                    <Text style={styles.modalButtonText}>Back</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={[styles.modalCancelButton, movePath.length > 1 ? { marginLeft: 10 } : {}]}
                  onPress={() => setMovePickerVisible(false)}
                >
                  <Text style={styles.modalButtonText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </View>
  );
}

export default function Index() {
  return <FolderView currentParentId={null} />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    paddingTop: 0,
  },
  breadcrumbContainer: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  breadcrumbItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breadcrumbText: {
    color: '#aaa',
    fontSize: 16,
    fontWeight: '500',
  },
  breadcrumbCurrent: {
    color: '#fff',
    fontWeight: 'bold',
  },
  breadcrumbSeparator: {
    color: '#666',
    fontSize: 16,
    marginHorizontal: 8,
  },
  topButtonsContainer: {
    alignItems: 'center',
    marginBottom: 80, // More space below buttons
  },
  addButton: {
    backgroundColor: '#D40000',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 30,
    marginBottom: 20,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  createFolderButton: {
    borderWidth: 2,
    borderColor: '#D40000',
    backgroundColor: '#222',
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 30,
  },
  createFolderText: {
    color: '#D40000',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyContentCentered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  searchIconImage: {
    width: 80,
    height: 80,
    tintColor: '#444',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#aaa',
    textAlign: 'center',
    marginBottom: 50,
  },
  foldersContainer: {
    paddingHorizontal: 20,
  },
  devicesContainer: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: 10,
    marginTop: 10,
  },
  folderCard: {
    backgroundColor: '#222',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
  },
  deviceCard: {
    backgroundColor: '#222',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
  },
  cardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  folderName: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  deviceName: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  deviceId: {
    fontSize: 14,
    color: '#aaa',
    marginTop: 5,
  },
  dots: {
    color: '#fff',
    fontSize: 24,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#111',
    padding: 30,
    borderRadius: 20,
    width: '85%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  modalText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 30,
  },
  modalInput: {
    backgroundColor: '#222',
    color: '#fff',
    width: '100%',
    padding: 15,
    borderRadius: 15,
    marginBottom: 20,
    fontSize: 16,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalCancelButton: {
    backgroundColor: '#333',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  modalSaveButton: {
    backgroundColor: '#D40000',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  modalDeleteButton: {
    backgroundColor: '#D40000',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  menuModalContent: {
    backgroundColor: '#111',
    padding: 20,
    borderRadius: 20,
    width: '80%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  menuItem: {
    paddingVertical: 15,
    width: '100%',
    alignItems: 'center',
  },
  menuItemText: {
    color: '#fff',
    fontSize: 18,
  },
  menuCancel: {
    paddingVertical: 15,
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
  },
  menuCancelText: {
    color: '#aaa',
    fontSize: 16,
  },
  movePickerContent: {
    backgroundColor: '#111',
    padding: 20,
    borderRadius: 20,
    width: '90%',
    maxHeight: '80%',
    alignItems: 'center',
  },
  movePathContainer: {
    width: '100%',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    marginBottom: 10,
  },
  movePathText: {
    color: '#aaa',
    fontSize: 16,
  },
  movePathCurrent: {
    color: '#fff',
    fontWeight: 'bold',
  },
  moveHereButton: {
    backgroundColor: '#D40000',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    marginBottom: 15,
  },
  moveHereText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  pickerFolderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#222',
    borderRadius: 10,
    marginBottom: 8,
    width: '100%',
  },
  pickerFolderName: {
    color: '#fff',
    fontSize: 18,
  },
  pickerArrow: {
    color: '#aaa',
    fontSize: 24,
  },
  emptyFolderText: {
    color: '#666',
    fontSize: 16,
    fontStyle: 'italic',
    marginVertical: 20,
  },
});