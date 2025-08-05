/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { useCallback, useEffect, useRef } from 'react';
import {
  AppState,
  Button,
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';
import axios from 'axios';
import {
  CustomPermissions,
  Connections,
  getDaily,
  getUserId,
  getActivity,
  initTerra,
  initConnection,
  getMenstruation,
  getBody,
  getNutrition,
  getSleep,
  checkAuth,
} from 'terra-react';

const devId = '';
const apiKey = '';
const connection = Connections.HEALTH_CONNECT;

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    console.log('test');
  }, []);

  useCallbackOnForegrounded(initializeWearableSdk);

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <Button
        title="Init Terra"
        onPress={() => {
          generateAuthToken()
            .then(async result => {
              console.log('🚀 ~ App ~ token:', result);
              await initializeWearableSdk();
            })
            .catch(error => console.log('error token', error));
          console.log('initTerra pressed');
        }}
      />
      <Button
        title="Sync health connect"
        onPress={() => {
          generateAuthToken()
            .then(result => {
              console.log('🚀 ~ App ~ result:', result);
              return syncHealthConnect(result);
            })
            .catch(error => console.log('error token', error));
          console.log('Button pressed');
        }}
      />
    </View>
  );
}

type TGenerateAuthTokenResponse = {
  status: string;
  token: string;
  expires_in: number;
};
const generateAuthToken = async () => {
  const response = await axios.post<TGenerateAuthTokenResponse>(
    'https://api.tryterra.co/v2/auth/generateAuthToken',
    null,
    {
      headers: {
        'dev-id': devId,
        'x-api-key': apiKey,
      },
    },
  );

  const { token } = response.data;

  return token;
};

async function initializeWearableSdk() {
  const initResult = await initTerra(devId, 'anyId');
  console.log('🚀 ~ App ~ initResult:', initResult);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

const customPermissionsList = [
  CustomPermissions.WORKOUT_TYPES,
  CustomPermissions.ACTIVITY_SUMMARY,
  CustomPermissions.LOCATION,
  CustomPermissions.CALORIES,
  CustomPermissions.STEPS,
  CustomPermissions.POWER,
  CustomPermissions.SPEED,
  CustomPermissions.HEART_RATE,
  CustomPermissions.HEART_RATE_VARIABILITY,
  CustomPermissions.HEIGHT,
  CustomPermissions.ACTIVE_DURATIONS,
  CustomPermissions.WEIGHT,
  CustomPermissions.FLIGHTS_CLIMBED,
  CustomPermissions.EXERCISE_DISTANCE,
  CustomPermissions.GENDER,
  CustomPermissions.DATE_OF_BIRTH,
  CustomPermissions.BASAL_ENERGY_BURNED,
  CustomPermissions.RESTING_HEART_RATE,
  CustomPermissions.BLOOD_GLUCOSE, // planned
  CustomPermissions.BODY_TEMPERATURE, // planned
  CustomPermissions.MINDFULNESS,
  CustomPermissions.SLEEP_ANALYSIS,
  CustomPermissions.RESPIRATORY_RATE,
  CustomPermissions.INTERBEAT,
  CustomPermissions.MENSTRUATION,
];

function syncHealthConnect(token: string) {
  initConnection(connection, token, true, customPermissionsList).then(_ => {
    let startDate = new Date();
    startDate.setMonth(5);
    startDate.setDate(1);
    startDate.setHours(0);
    startDate.setMinutes(0);
    startDate.setSeconds(0);
    let endDate = new Date();
    endDate.setMonth(6);
    endDate.setDate(16);
    getActivity(connection, startDate, new Date(), true)
      .then((d: any) =>
        console.log(
          '🚀 ~ initTerraHealthConnect ~ body:',
          JSON.stringify(d.data),
        ),
      )
      .catch((e: any) => console.log(e));
    getBody(connection, startDate, new Date(), false, true)
      .then((d: any) => {
        console.log(
          '🚀 ~ initTerraHealthConnect ~ body:',
          JSON.stringify(d.data),
        );
      })
      .catch((e: any) => console.log(e));
    getDaily(connection, startDate, endDate, true)
      .then((d: any) => {
        console.log(
          '🚀 ~ initTerraHealthConnect ~ daily:',
          JSON.stringify(d.data),
        );
      })
      .catch((e: any) => console.log(e));
    // getMenstruation(connection, startDate, new Date())
    //   .then((d: any) =>
    //     console.log(
    //       '🚀 ~ initTerraHealthConnect ~ menstruation:',
    //       JSON.stringify(d.data),
    //     ),
    //   )
    //   .catch((e: any) => console.log(e));
    getNutrition(connection, startDate, new Date(), true)
      .then((d: any) =>
        console.log(
          '🚀 ~ initTerraHealthConnect ~ nutrition:',
          JSON.stringify(d.data),
        ),
      )
      .catch((e: any) => console.log(e));
    getSleep(connection, startDate, new Date(), true)
      .then((d: any) =>
        console.log(
          '🚀 ~ initTerraHealthConnect ~ sleep:',
          JSON.stringify(d.data),
        ),
      )
      .catch((e: any) => console.log(e));

    getUserId(connection)
      .then(de => {
        console.log('🚀 ~ initTerraHealthConnect ~ de.userId:', de.userId);
      })
      .catch(ee => console.log(ee));
    checkAuth(connection, devId).then(d => {
      console.log('🚀 ~ initTerraHealthConnect ~ checkAuth:', d);
    });
  });
}

const useCallbackOnForegrounded = (cb: () => void) => {
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (appState.current === 'background' && nextAppState === 'active') {
        cb();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [cb]);
};

export default App;
