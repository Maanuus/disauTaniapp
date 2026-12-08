import { StyleSheet, Text, View } from 'react-native';

import { greeting } from '@/utils/greeting';

export default function Index() {
  return (
    <View style={styles.container}>
      <Text>{greeting()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
