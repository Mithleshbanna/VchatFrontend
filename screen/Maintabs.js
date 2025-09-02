import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  ActivityIndicator,
  RefreshControl,
  Alert,
  StatusBar,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AlertAsync from 'react-native-alert-async';

const API_BASE_URL = 'http://10.197.147.112:3000';

export default function App({navigation}) {
  const [users, setUsers] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [minAge, setMinAge] = useState('');
  const [maxAge, setMaxAge] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentUser, setCurrentUser] = useState(null);
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    age: '',
    role: 'user',
    password: '',
  });
  const [madeInIndiaText, setMadeInIndiaText] = useState('Made in India 🇮🇳');

  // Custom alert function with better styling
  const showCustomAlert = async (title, message, type = 'info') => {
    let buttons = [
      {
        text: 'OK',
        onPress: () => true,
        style: type === 'error' ? 'destructive' : 'default'
      }
    ];

    return AlertAsync(
      title,
      message,
      buttons,
      { cancelable: true }
    );
  };

  // Get current user from AsyncStorage
  const getCurrentUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('userData');
      if (userData) {
        const parsedData = JSON.parse(userData);
        setCurrentUser(parsedData);
      }
    } catch (error) {
      console.error('Error getting current user:', error);
    }
  };

  // Fetch users from API
  const fetchUsers = async () => {
    setRefreshing(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/allusers`);
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      const data = await response.json();

      // Apply client-side filtering and sorting
      let filteredUsers = [...data];

      // Apply search filter
      if (searchQuery) {
        filteredUsers = filteredUsers.filter(user =>
          user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      // Apply age filter
      if (minAge || maxAge) {
        const min = minAge ? parseInt(minAge) : 0;
        const max = maxAge ? parseInt(maxAge) : 100;
        filteredUsers = filteredUsers.filter(user => user.age >= min && user.age <= max);
      }

      // Apply sorting
      filteredUsers.sort((a, b) => {
        if (sortOrder === 'asc') {
          return a[sortField] > b[sortField] ? 1 : -1;
        } else {
          return a[sortField] < b[sortField] ? 1 : -1;
        }
      });

      setUsers(filteredUsers);
    } catch (error) {
      showCustomAlert('Error', 'Failed to fetch users', 'error');
      console.error('Error fetching users:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const createUser = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/createpost`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...userForm,
          age: parseInt(userForm.age),
        }),
      });

      const resText = await response.text();
      console.log('Create User Response:', resText);

      if (!response.ok) {
        throw new Error('Failed to create user');
      }

      await showCustomAlert('Success', 'User created successfully', 'success');
      setShowUserModal(false);
      setUserForm({ name: '', email: '', age: '', role: 'user', password: '' });
      fetchUsers();
    } catch (error) {
      await showCustomAlert('Error', 'Failed to create user', 'error');
      console.error('Error creating user:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const updateUser = async (userId) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...userForm,
          age: parseInt(userForm.age),
        }),
      });

      const resText = await response.text();
      console.log('Update User Response:', resText);

      if (!response.ok) {
        throw new Error('Failed to update user');
      }

      await showCustomAlert('Success', 'User updated successfully', 'success');
      setShowUserModal(false);
      setEditingUser(null);
      setUserForm({ name: '', email: '', age: '', role: 'user', password: '' });
      fetchUsers();
    } catch (error) {
      await showCustomAlert('Error', 'Failed to update user', 'error');
      console.error('Error updating user:', error);
    } finally {
      setLoading(false);
    }
  };

  // Delete user via API
  const deleteUser = async (userId) => {
    try {
      const choice = await AlertAsync(
        'Confirm Delete',
        'Are you sure you want to delete this user?',
        [
          {
            text: 'Cancel',
            onPress: () => false,
            style: 'cancel',
          },
          {
            text: 'Delete',
            onPress: () => true,
            style: 'destructive',
          },
        ],
        { cancelable: true }
      );

      if (choice) {
        const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
          method: 'DELETE',
        });

        if (!response.ok) {
          throw new Error('Failed to delete user');
        }

        showCustomAlert('Success', 'User deleted successfully', 'success');
        // Refresh the user list
        fetchUsers();
      }
    } catch (error) {
      showCustomAlert('Error', 'Failed to delete user', 'error');
      console.error('Error deleting user:', error);
    }
  };

  // Open edit user modal
  const openEditModal = (user) => {
    setEditingUser(user);
    setUserForm({
      name: user.name,
      email: user.email,
      age: String(user.age),
      role: user.role,
      password: ''
    });
    setShowUserModal(true);
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      const choice = await AlertAsync(
        'Confirm Logout',
        'Are you sure you want to logout?',
        [
          {
            text: 'Cancel',
            onPress: () => false,
            style: 'cancel',
          },
          {
            text: 'Logout',
            onPress: () => true,
            style: 'destructive',
          },
        ],
        { cancelable: true }
      );

      if (choice) {
        // 🔴 token delete karo
        await AsyncStorage.removeItem("userToken");
        await AsyncStorage.removeItem("userData");

        // ✅ Success alert dikhao
        showCustomAlert('Success', 'Logged out successfully', 'success');

        // ✅ Login screen par bhej do
        setTimeout(() => {
          navigation.replace("Login");  // "Login" tumhare stack me defined hona chahiye
        }, 1000);
      }
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  // Calculate average age
  const averageAge = users.length > 0
    ? users.reduce((sum, user) => sum + user.age, 0) / users.length
    : 0;

  // Function to change the "Made in India" text
  const changeMadeInIndiaText = () => {
    const texts = [
      'Made in India 🇮🇳',
      'Proudly Indian 🇮🇳',
      'Atmanirbhar Bharat 🇮🇳',
      'Digital India 🇮🇳',
      'Vocal for Local 🇮🇳'
    ];
    const randomIndex = Math.floor(Math.random() * texts.length);
    setMadeInIndiaText(texts[randomIndex]);
  };

  // Load users on component mount or when filters change
  useEffect(() => {
    fetchUsers();
    getCurrentUser();
  }, [searchQuery, minAge, maxAge, sortField, sortOrder]);

  return (
    <View style={styles.dashboardContainer}>
      <StatusBar backgroundColor="#2c3e50" barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfoHeader}>
          {currentUser && (
            <Image 
              source={currentUser.profileImage ? { uri: `${API_BASE_URL}/${currentUser.profileImage}` } : require('./assets/vchat.png')} 
              style={styles.userAvatar}
              defaultSource={require('./assets/vchat.png')}
            />
          )}
          <View>
            <Text style={styles.headerTitle}>User Management Dashboard</Text>
            {currentUser && (
              <Text style={styles.welcomeText}>Welcome, {currentUser.name}</Text>
            )}
          </View>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color="#fff" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search users..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#888"
          />
        </View>

        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons name="filter" size={20} color="#fff" />
          <Text style={styles.filterButtonText}>Filters</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            setEditingUser(null);
            setUserForm({ name: '', email: '', age: '', role: 'user', password: '' });
            setShowUserModal(true);
          }}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filters Panel */}
      {showFilters && (
        <View style={styles.filtersPanel}>
          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Age Range:</Text>
            <TextInput
              style={styles.ageInput}
              placeholder="Min"
              keyboardType="numeric"
              value={minAge}
              onChangeText={setMinAge}
              placeholderTextColor="#888"
            />
            <Text style={styles.filterLabel}>to</Text>
            <TextInput
              style={styles.ageInput}
              placeholder="Max"
              keyboardType="numeric"
              value={maxAge}
              onChangeText={setMaxAge}
              placeholderTextColor="#888"
            />
          </View>

          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Sort by:</Text>
            <TouchableOpacity
              style={[styles.sortOption, sortField === 'name' && styles.sortOptionActive]}
              onPress={() => setSortField('name')}
            >
              <Text style={sortField === 'name' ? styles.sortOptionTextActive : styles.sortOptionText}>
                Name
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortOption, sortField === 'age' && styles.sortOptionActive]}
              onPress={() => setSortField('age')}
            >
              <Text style={sortField === 'age' ? styles.sortOptionTextActive : styles.sortOptionText}>
                Age
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortOption, sortField === 'role' && styles.sortOptionActive]}
              onPress={() => setSortField('role')}
            >
              <Text style={sortField === 'role' ? styles.sortOptionTextActive : styles.sortOptionText}>
                Role
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.filterRow}>
            <Text style={styles.filterLabel}>Order:</Text>
            <TouchableOpacity
              style={[styles.sortOrderOption, sortOrder === 'asc' && styles.sortOrderOptionActive]}
              onPress={() => setSortOrder('asc')}
            >
              <Text style={sortOrder === 'asc' ? styles.sortOptionTextActive : styles.sortOptionText}>
                Ascending
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortOrderOption, sortOrder === 'desc' && styles.sortOrderOptionActive]}
              onPress={() => setSortOrder('desc')}
            >
              <Text style={sortOrder === 'desc' ? styles.sortOptionTextActive : styles.sortOptionText}>
                Descending
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="people" size={30} color="#3498db" />
          <Text style={styles.statNumber}>{users.length}</Text>
          <Text style={styles.statLabel}>Total Users</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="time" size={30} color="#e74c3c" />
          <Text style={styles.statNumber}>{averageAge.toFixed(1)}</Text>
          <Text style={styles.statLabel}>Avg. Age</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="shield" size={30} color="#2ecc71" />
          <Text style={styles.statNumber}>
            {users.filter(user => user.role === 'admin').length}
          </Text>
          <Text style={styles.statLabel}>Admins</Text>
        </View>
      </View>

      {/* Users List */}
      <FlatList
        data={users}
        keyExtractor={(item) => item._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={fetchUsers} />
        }
        renderItem={({ item }) => (
          <View style={styles.userCard}>
            <View style={styles.userInfo}>
              <Image 
                source={item.profileImage ? { uri: `${API_BASE_URL}/${item.profileImage}` } : require('./assets/vchat.png')} 
                style={styles.userAvatarSmall}
                defaultSource={require('./assets/vchat.png')}
              />
              <View style={styles.userDetailsContainer}>
                <Text style={styles.userName}>{item.name}</Text>
                <Text style={styles.userEmail}>{item.email}</Text>
                <View style={styles.userDetails}>
                  <Text style={styles.userAge}>Age: {item.age}</Text>
                  <Text style={[
                    styles.userRole,
                    item.role === 'admin' ? styles.adminRole : styles.userRoleText
                  ]}>
                    {item.role.toUpperCase()}
                  </Text>
                </View>
              </View>
            </View>
            <View style={styles.userActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => openEditModal(item)}
              >
                <Ionicons name="create-outline" size={20} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => deleteUser(item._id)}
              >
                <Ionicons name="trash-outline" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={60} color="#bdc3c7" />
            <Text style={styles.emptyStateText}>
              {refreshing ? 'Loading users...' : 'No users found'}
            </Text>
          </View>
        }
      />

      {/* Add/Edit User Modal */}
      <Modal
        visible={showUserModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowUserModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingUser ? 'Edit User' : 'Add New User'}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Full Name"
              placeholderTextColor="#888"
              value={userForm.name}
              onChangeText={(text) => setUserForm({ ...userForm, name: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#888"
              keyboardType="email-address"
              autoCapitalize="none"
              value={userForm.email}
              onChangeText={(text) => setUserForm({ ...userForm, email: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Age"
              placeholderTextColor="#888"
              keyboardType="numeric"
              value={userForm.age}
              onChangeText={(text) => setUserForm({ ...userForm, age: text })}
            />
            
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#888"
              secureTextEntry
              value={userForm.password}
              onChangeText={(text) => setUserForm({ ...userForm, password: text })}
            />

            <View style={styles.roleSelector}>
              <Text style={styles.roleLabel}>Role:</Text>
              <TouchableOpacity
                style={[
                  styles.roleOption,
                  userForm.role === 'user' && styles.roleOptionActive
                ]}
                onPress={() => setUserForm({ ...userForm, role: 'user' })}
              >
                <Text style={userForm.role === 'user' ? styles.roleOptionTextActive : styles.roleOptionText}>
                  User
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.roleOption,
                  userForm.role === 'admin' && styles.roleOptionActive
                ]}
                onPress={() => setUserForm({ ...userForm, role: 'admin' })}
              >
                <Text style={userForm.role === 'admin' ? styles.roleOptionTextActive : styles.roleOptionText}>
                  Admin
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowUserModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveButton}
                onPress={() => {
                  if (editingUser) {
                    updateUser(editingUser._id);
                  } else {
                    createUser();
                  }
                }}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingUser ? 'Update' : 'Create'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      <TouchableOpacity style={styles.madeInIndiaContainer} onPress={changeMadeInIndiaText}>
        <Text style={styles.madeInIndiaText}>{madeInIndiaText}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  dashboardContainer: {
    flex: 1,
    backgroundColor: '#ecf0f1',
  },
  header: {
    backgroundColor: '#2c3e50',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
    zIndex: 10,
  },
  userInfoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
    borderWidth: 2,
    borderColor: '#fff',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },
  welcomeText: {
    color: '#ecf0f1',
    fontSize: 14,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e74c3c',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: '#fff',
    marginLeft: 5,
    fontWeight: '600',
  },
  controls: {
    flexDirection: 'row',
    padding: 15,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginRight: 10,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3498db',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    marginRight: 10,
  },
  filterButtonText: {
    color: '#fff',
    marginLeft: 5,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#2ecc71',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  filtersPanel: {
    backgroundColor: '#fff',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    flexWrap: 'wrap',
  },
  filterLabel: {
    marginRight: 10,
    fontWeight: '600',
    color: '#2c3e50',
  },
  ageInput: {
    backgroundColor: '#f5f5f5',
    borderRadius: 5,
    padding: 8,
    width: 60,
    textAlign: 'center',
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: '#ddd',
    color: '#333',
  },
  sortOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginHorizontal: 5,
    backgroundColor: '#f5f5f5',
    marginBottom: 5,
  },
  sortOptionActive: {
    backgroundColor: '#3498db',
  },
  sortOptionText: {
    color: '#7f8c8d',
  },
  sortOptionTextActive: {
    color: '#fff',
  },
  sortOrderOption: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    marginHorizontal: 5,
    backgroundColor: '#f5f5f5',
    marginBottom: 5,
  },
  sortOrderOptionActive: {
    backgroundColor: '#3498db',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 15,
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  statCard: {
    alignItems: 'center',
    padding: 10,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2c3e50',
    marginTop: 5,
    marginBottom: 5,
  },
  statLabel: {
    color: '#7f8c8d',
    fontSize: 12,
    fontWeight: '600',
  },
  userCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    marginHorizontal: 15,
    marginBottom: 10,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAvatarSmall: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  userDetailsContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 5,
    color: '#2c3e50',
  },
  userEmail: {
    color: '#7f8c8d',
    marginBottom: 5,
  },
  userDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userAge: {
    marginRight: 15,
    color: '#34495e',
    fontWeight: '500',
  },
  userRole: {
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    fontSize: 12,
  },
  userRoleText: {
    backgroundColor: '#bdc3c7',
    color: '#2c3e50',
  },
  adminRole: {
    backgroundColor: '#e74c3c',
    color: '#fff',
  },
  userActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: 8,
    marginLeft: 10,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    width: 40,
    height: 40,
  },
  editButton: {
    backgroundColor: '#3498db',
  },
  deleteButton: {
    backgroundColor: '#e74c3c',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    marginTop: 10,
    fontSize: 16,
    color: '#7f8c8d',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    width: '90%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 20,
    color: '#2c3e50',
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    color: '#333',
  },
  roleSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    flexWrap: 'wrap',
  },
  roleLabel: {
    marginRight: 10,
    fontWeight: '600',
    color: '#2c3e50',
  },
  roleOption: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    marginHorizontal: 5,
    backgroundColor: '#f5f5f5',
    marginBottom: 5,
  },
  roleOptionActive: {
    backgroundColor: '#3498db',
  },
  roleOptionText: {
    color: '#7f8c8d',
  },
  roleOptionTextActive: {
    color: '#fff',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 10,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
  },
  cancelButtonText: {
    color: '#7f8c8d',
    fontWeight: '600',
  },
  saveButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#2ecc71',
    minWidth: 100,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  madeInIndiaContainer: {
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#dee2e6',
  },
  madeInIndiaText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF9933',
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});