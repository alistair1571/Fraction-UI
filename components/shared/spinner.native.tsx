import { ActivityIndicator } from 'react-native';

/** The system's own spinner, for a moment's wait inside a control. */
export const Spinner = ({ color }: { color: string }) => <ActivityIndicator size="small" color={color} />;
