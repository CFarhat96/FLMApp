import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

export default function About() {
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.text}>
        FLM is creating the most advanced lighting system on the planet. As the world's first completely wireless system, it has been designed to address the needs of an extremely wide array of applications / industries. The system has been developed to not only cover the needs of vehicles in dynamic environments, but work zones, cities, buildings, and so many more all in one place. All able to communicate with each other and be customized for users exact needs. This creates a HYPER-interconnected system.{'\n\n'}
        Not only are we developing systems that can be woven together but our products are also made to engage with external stimuli. This means we not only have a system that can be interconnected but is also highly responsive to its environment, users needs, and is even proactive at monitoring the health of the entire system.{'\n\n'}
        Additionally, we are developing security systems that will revolutionize automotive security and the response to emergencies. We will then tie this in with residential and commercial areas to access everything all in one place. As these will be built on the back of our lighting systems, they will also be just as dynamic.{'\n\n'}
        Although the systems are far ahead of anything on the market, we understand they must be designed for easy use and implementation. That is why even though our back end may be extremely complex, users have a very easy experience implementing (easier in fact than what is currently done).{'\n\n'}
        The move to these systems will be the most foundational shift in the lighting industry since the move from halogen / incandescent to LED's, and this may very well be an even more transformative shift as we have completely innovated the system by which lighting functions, not simply the method by which light is delivered.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    padding: 20,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 24,
  },
});