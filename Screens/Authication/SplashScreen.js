import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  StatusBar,
  Dimensions,
  ImageBackground,
  TouchableOpacity
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const { width, height } = Dimensions.get('window');

const SplashScreen = () => {
  const navigation = useNavigation();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const buttonSlideAnim = useRef(new Animated.Value(50)).current; // For sliding up the continue button
  const buttonOpacityAnim = useRef(new Animated.Value(0)).current;

  const [isReturningUser, setIsReturningUser] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    // Initial Logo Animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      })
    ]).start();

    const checkAppStatus = async () => {
      const hasLaunched = await AsyncStorage.getItem('hasLaunched');
      
      if (hasLaunched === null) {
        // FIRST TIME: Wait 2.5s then go to Onboarding
        timeoutRef.current = setTimeout(() => {
          navigation.replace('AppIntroScreen');
        }, 2500);
      } else {
        // RETURNING USER: Show Continue button, wait 8 seconds then go to Login
        setIsReturningUser(true);

        // Animate the Continue Button in
        Animated.parallel([
          Animated.timing(buttonOpacityAnim, {
            toValue: 1,
            duration: 800,
            delay: 1000,
            useNativeDriver: true,
          }),
          Animated.spring(buttonSlideAnim, {
            toValue: 0,
            friction: 5,
            delay: 1000,
            useNativeDriver: true,
          })
        ]).start();

        timeoutRef.current = setTimeout(() => {
          navigation.replace('LoginScreen');
        }, 8000);
      }
    };

    checkAppStatus();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleContinue = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    navigation.replace('LoginScreen');
  };

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <ImageBackground 
        source={require('../../assets/onboarding_donate_clothes_1778534759412.png')} 
        style={styles.bg}
        blurRadius={5}
      >
        <View style={styles.overlay} />
        
        <Animated.View style={[styles.logoContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.logoCircle}>
             <Text style={styles.logoIcon}>💚</Text>
          </View>
          <Text style={styles.brandName}>
            Charity <Text style={{ color: '#10B981', fontWeight: '800' }}>Cloth</Text> The Poor
          </Text>
          <Text style={styles.tagline}>Clothe the Poor, Change a Life</Text>
        </Animated.View>

        {/* Continue Button for Returning Users */}
        {isReturningUser && (
          <Animated.View 
            style={[
              styles.continueWrapper, 
              { 
                opacity: buttonOpacityAnim, 
                transform: [{ translateY: buttonSlideAnim }] 
              }
            ]}
          >
            <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
              <Text style={styles.continueText}>Continue to Login</Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color="#FFF" style={{marginLeft: 5}} />
            </TouchableOpacity>
          </Animated.View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>MADE WITH ❤️ FOR HUMANITY</Text>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  bg: { width: width, height: height, justifyContent: 'center', alignItems: 'center' },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(122, 92, 88, 0.7)' },
  logoContainer: { alignItems: 'center', marginBottom: 50 },
  logoCircle: { 
    width: 100, 
    height: 100, 
    borderRadius: 50, 
    backgroundColor: '#FFF', 
    justifyContent: 'center', 
    alignItems: 'center',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    marginBottom: 20
  },
  logoIcon: { fontSize: 50 },
  brandName: { 
    fontSize: 36, 
    fontWeight: '300', 
    color: '#FFF', 
    letterSpacing: 1,
    fontStyle: 'italic',
  },
  tagline: { 
    fontSize: 14, 
    color: '#F1F5F9', 
    marginTop: 5, 
    fontWeight: '700',
    letterSpacing: 1,
    opacity: 0.8
  },
  continueWrapper: {
    position: 'absolute',
    bottom: 120,
    alignItems: 'center',
    width: '100%'
  },
  continueButton: {
    flexDirection: 'row',
    backgroundColor: '#10B981',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  continueText: {
    color: '#FFF',
    fontWeight: '800',
    fontSize: 16,
    letterSpacing: 1
  },
  footer: { 
    position: 'absolute', 
    bottom: 50, 
    alignItems: 'center' 
  },
  footerText: { 
    fontSize: 10, 
    color: '#FFF', 
    fontWeight: '900', 
    letterSpacing: 3,
    opacity: 0.6
  }
});

export default SplashScreen;
