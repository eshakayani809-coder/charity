  import React from 'react';
  import { NavigationContainer } from '@react-navigation/native';
  import { createNativeStackNavigator } from '@react-navigation/native-stack';


  import LoginScreen from './Screens/Authication/LoginScreen';
  import RegisterScreen from './Screens/Authication/RegisterScreen';
  import AdminDashboard from './Screens/Admin/AdminDashboard';
  import AdminSeeWorkRating from './Screens/Admin/AdminSeeWorkRating';

  // Donor Screens
  import DonorDashboardScreen from './Screens/Donor/DonorDashboardScreen';
  import DonorHistoryScreen from './Screens/Donor/DonorHistoryScreen';
  import AddDonationScreen from './Screens/Donor/AddDonationScreen';
  import DonorProfileScreen from './Screens/Donor/DonorProfileScreen';
  import DonorNotification from './Screens/Donor/DonorNotification';

  // Donee Screens
  import DoneeDashboard from './Screens/Donee/DoneeDashboard';
  import DoneeHistory from './Screens/Donee/DoneeHistory';
  import RequestClothScreen from './Screens/Donee/RequestClothScreen';
  import DoneeProfile from './Screens/Donee/DoneeProfile';
  import RatingScreen from './Screens/Donee/RatingScreen';
  import DoneeRatingHistory from './Screens/Donee/DoneeRatingHistory';

  // Rider Screens
  import RiderDashboard from './Screens/Rider/RiderDashboard';
  import RiderHistory from './Screens/Rider/RiderHistory';
  import RiderScreen from './Screens/Rider/RiderScreen';
  import ProfileScreen from './Screens/Rider/ProfileScreen';

  // Warehouse Screens
  import WarehouseDashboard from './Screens/Warehouse/WarehouseDashboard';
  import IncomingRequestsScreen from './Screens/Warehouse/IncomingRequestsScreen';
  import WarehouseWorkerRegister from './Screens/Warehouse/WarehouseWorkerRegister';
  import WarehouseRatingsScreen from './Screens/Warehouse/WarehouseRatingsScreen';


  import BroadcastMessageToDonor from './Screens/Warehouse/BroadcastMessageToDonor';
  import DepartmentQueue from './Screens/Warehouse/DepartmentQueue';
  import Inventory from './Screens/Warehouse/Inventory';
  import Catagorization from './Screens/Warehouse/Categorization';
  import ReqToWarehouse from './Screens/Warehouse/ReqToWarehouse';
  import RequestsInProcess from './Screens/Warehouse/RequestsInProcess';

  import DoneeSupportChat from './Screens/Donee/DoneeSupportChat';
  import DonorSupportChat from './Screens/Donor/DonorSupportChat';
  import WarehouseChatSupport from './Screens/Warehouse/WarehouseChatSupport';

  // Categorization Officer Screens
  import Catagorization_Dashboard from './Screens/Catagorization_officer/Catagorization_Dashboard';
  import Catagorization_History from './Screens/Catagorization_officer/Catagorization_History';
  import AdminLogin from './Screens/Admin/AdminLogin';
  import Categorization from './Screens/Warehouse/Categorization';

  import Dispatching_Dashboard from './Screens/DispatchingOfficer/Dispatching_Dashboard';
  import Dispatching_Items from './Screens/DispatchingOfficer/Dispatching_Items';

  import Reparing_dept from './Screens/Reparing_Dept/Reparing_dept';
  import Washing_dept from './Screens/Washing_Dept/Washing_dept';

  const Stack = createNativeStackNavigator();

  export default function App() {
    return (
      <NavigationContainer>
        <Stack.Navigator initialRouteName="LoginScreen" screenOptions={{ headerShown: false }}>

          <Stack.Screen name="LoginScreen" component={LoginScreen} />
          <Stack.Screen name="RegisterScreen" component={RegisterScreen} />
          <Stack.Screen name="AdminLogin" component={AdminLogin} />
          <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
          <Stack.Screen name="AdminSeeWorkRating" component={AdminSeeWorkRating}/>

          {/* Categorization Officer */}
          <Stack.Screen name="Catagorization_Dashboard" component={Catagorization_Dashboard} />
          <Stack.Screen name="Catagorization_History" component={Catagorization_History} />

          {/* Dispatching Officer */}
          <Stack.Screen name="Dispatching_Dashboard" component={Dispatching_Dashboard} />
          <Stack.Screen name="Dispatching_Items" component={Dispatching_Items} />

          {/* Donor Screens */}
          <Stack.Screen name="DonorDashboardScreen" component={DonorDashboardScreen} />
          <Stack.Screen name="DonorHistoryScreen" component={DonorHistoryScreen} />
          <Stack.Screen name="AddDonationScreen" component={AddDonationScreen} />
          <Stack.Screen name="DonorProfileScreen" component={DonorProfileScreen} />
          <Stack.Screen name="DonorNotification" component={DonorNotification} />
          <Stack.Screen name="DonorSupportChat" component={DonorSupportChat} />

          {/* Donee Screens */}
          <Stack.Screen name="DoneeDashboard" component={DoneeDashboard} />
          <Stack.Screen name="DoneeHistory" component={DoneeHistory} />
          <Stack.Screen name="RequestClothScreen" component={RequestClothScreen} />
          <Stack.Screen name="DoneeProfile" component={DoneeProfile} />
          <Stack.Screen name="DoneeSupportChat" component={DoneeSupportChat} />
          <Stack.Screen name="RatingScreen" component={RatingScreen} />
          <Stack.Screen name="DoneeRatingHistory" component={DoneeRatingHistory} />

          {/* Rider Screens */}
          <Stack.Screen name="RiderDashboard" component={RiderDashboard} />
          <Stack.Screen name="RiderHistory" component={RiderHistory} />
          <Stack.Screen name="RiderScreen" component={RiderScreen} />
          <Stack.Screen name="ProfileScreen" component={ProfileScreen} />

          {/* Warehouse Screens */}
          <Stack.Screen name="WarehouseDashboard" component={WarehouseDashboard} />
          <Stack.Screen name="IncomingRequestsScreen" component={IncomingRequestsScreen} />
          <Stack.Screen name="Categorization" component={Categorization} />
          <Stack.Screen name="WarehouseChatSupport" component={WarehouseChatSupport} />
          <Stack.Screen name="WarehouseRatingsScreen" component={WarehouseRatingsScreen} />


          <Stack.Screen name="BroadcastMessageToDonor" component={BroadcastMessageToDonor} />
          <Stack.Screen name="DepartmentQueue" component={DepartmentQueue} />
          <Stack.Screen name="Inventory" component={Inventory} />
          <Stack.Screen name="ReqToWarehouse" component={ReqToWarehouse} />
          <Stack.Screen name="RequestsInProcess" component={RequestsInProcess} />
          <Stack.Screen name="WarehouseWorkerRegister" component={WarehouseWorkerRegister} />
          <Stack.Screen name="Washing_dept" component={Washing_dept} />
          <Stack.Screen name="Reparing_dept" component={Reparing_dept} />

        </Stack.Navigator>
      </NavigationContainer>
    );
  }