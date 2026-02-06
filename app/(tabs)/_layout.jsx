import { Tabs } from 'expo-router';
const TabsLayout = () => {

    return (

        <Tabs
            screenOptions={{
                tabBarStyle: {
                    display: "none",
                },
                headerShown: false,
            }}
        >
            <Tabs.Screen name="index" />
        </Tabs>)

}

export default TabsLayout