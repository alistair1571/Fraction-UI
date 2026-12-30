import { Children, Fragment } from 'react';
import { View } from 'react-native';
import { Grouped } from '../shared/grouped';
import { Layout, useHug } from '../shared/provider.native';
import { Seam } from '../shared/seam.native';
import type { ButtonGroupProps } from './button-group.props';

export function ButtonGroup({ label, children, size = 'md' }: ButtonGroupProps) {
  const hug = useHug();
  const parts = Children.toArray(children);
  return (
    <View accessibilityLabel={label} style={[{ flexDirection: 'row', flexShrink: 0 }, hug]}>
      <Layout.Provider value={{ row: true, stretch: false }}>
        {parts.map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <Seam />}
            <Grouped.Provider value={{ size, variant: 'secondary', ...(parts.length > 1 ? { place: i === 0 ? 'start' : i === parts.length - 1 ? 'end' : 'middle' } : {}) }}>{part}</Grouped.Provider>
          </Fragment>
        ))}
      </Layout.Provider>
    </View>
  );
}
