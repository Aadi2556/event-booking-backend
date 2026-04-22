import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import RegisterScreen                from '../screens/RegisterScreen';
import LoginScreen                   from '../screens/LoginScreen';
import DashboardScreen               from '../screens/DashboardScreen';
import EventListScreen               from '../screens/EventListScreen';
import EventFormScreen               from '../screens/EventFormScreen';
import VendorListScreen              from '../screens/VendorListScreen';
import VendorFormScreen              from '../screens/VendorFormScreen';
import SponsorListScreen             from '../screens/SponsorListScreen';
import SponsorFormScreen             from '../screens/SponsorFormScreen';
import HallListScreen                from '../screens/HallListScreen';
import HallFormScreen                from '../screens/HallFormScreen';
import UserLoginScreen               from '../screens/UserLoginScreen';
import UserRegisterScreen            from '../screens/UserRegisterScreen';
import UserDashboardScreen           from '../screens/UserDashboardScreen';
import UserEventListScreen           from '../screens/UserEventListScreen';
import UserEventDetailScreen         from '../screens/UserEventDetailScreen';
import MyEnrollmentsScreen           from '../screens/MyEnrollmentsScreen';
import MyTicketsScreen               from '../screens/MyTicketsScreen';
import UserPaymentsScreen            from '../screens/UserPaymentsScreen';
import AdminPaymentsScreen           from '../screens/AdminPaymentsScreen';
import UserHallListScreen            from '../screens/UserHallListScreen';
import UserHallBookingScreen         from '../screens/UserHallBookingScreen';
import MyHallBookingsScreen          from '../screens/MyHallBookingsScreen';
import UserPaymentOverviewScreen     from '../screens/UserPaymentOverviewScreen';
import AdminTicketManagementScreen   from '../screens/AdminTicketManagementScreen';
import AdminHallDetailsScreen        from '../screens/AdminHallDetailsScreen';
import SponsorLoginScreen     from '../screens/SponsorLoginScreen';
import SponsorRegisterScreen  from '../screens/SponsorRegisterScreen';
import SponsorDashboardScreen from '../screens/SponsorDashboardScreen';
import MyFeedbackScreen from '../screens/MyFeedbackScreen';
import AdminFeedbackScreen from '../screens/AdminFeedbackScreen';


const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="UserLogin"
        screenOptions={{ headerShown: false }}
      >
        {/* ── User screens ──────────────────────────────────────────────────── */}
        <Stack.Screen name="UserLogin"            component={UserLoginScreen} />
        <Stack.Screen name="UserRegister"         component={UserRegisterScreen} />
        <Stack.Screen name="UserDashboard"        component={UserDashboardScreen} />
        <Stack.Screen name="UserEventList"        component={UserEventListScreen} />
        <Stack.Screen name="UserEventDetail"      component={UserEventDetailScreen} />
        <Stack.Screen name="MyEnrollments"        component={MyEnrollmentsScreen} />
        <Stack.Screen name="MyTickets"            component={MyTicketsScreen} />
        <Stack.Screen name="UserPayments"         component={UserPaymentsScreen} />
        <Stack.Screen name="UserHallList"         component={UserHallListScreen} />
        <Stack.Screen name="UserHallBooking"      component={UserHallBookingScreen} />
        <Stack.Screen name="MyHallBookings"       component={MyHallBookingsScreen} />
        <Stack.Screen name="UserPaymentOverview"  component={UserPaymentOverviewScreen} />

        {/* ── Admin screens ─────────────────────────────────────────────────── */}
        <Stack.Screen name="Login"                  component={LoginScreen} />
        <Stack.Screen name="Register"               component={RegisterScreen} />
        <Stack.Screen name="Dashboard"              component={DashboardScreen} />
        <Stack.Screen name="EventList"              component={EventListScreen} />
        <Stack.Screen name="EventForm"              component={EventFormScreen} />
        <Stack.Screen name="VendorList"             component={VendorListScreen} />
        <Stack.Screen name="VendorForm"             component={VendorFormScreen} />
        <Stack.Screen name="SponsorList"            component={SponsorListScreen} />
        <Stack.Screen name="SponsorForm"            component={SponsorFormScreen} />
        <Stack.Screen name="HallList"               component={HallListScreen} />
        <Stack.Screen name="HallForm"               component={HallFormScreen} />
        <Stack.Screen name="AdminPayments"          component={AdminPaymentsScreen} />
        <Stack.Screen name="AdminTicketManagement"  component={AdminTicketManagementScreen} />
        <Stack.Screen name="AdminHallDetails"       component={AdminHallDetailsScreen} />
        <Stack.Screen name="SponsorLogin"     component={SponsorLoginScreen} />
        <Stack.Screen name="SponsorRegister"  component={SponsorRegisterScreen} />
        <Stack.Screen name="SponsorDashboard" component={SponsorDashboardScreen} />
        <Stack.Screen name="MyFeedback" component={MyFeedbackScreen} />
        <Stack.Screen name="AdminFeedback" component={AdminFeedbackScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}