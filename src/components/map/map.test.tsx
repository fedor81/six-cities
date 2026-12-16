import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

import { makeCity, makeOffer } from '../../test';
import Map from './map';

const leaflet = vi.hoisted(() => {
  type FakeIconOptions = { iconUrl: string };

  class FakeMap {
    options: { center: { lat: number; lng: number }; zoom: number };
    layers: unknown[] = [];
    setView = vi.fn();
    remove = vi.fn();

    constructor(_container: unknown, options: FakeMap['options']) {
      this.options = options;
      leaflet.maps.push(this);
    }

    addLayer(layer: unknown) {
      this.layers.push(layer);
      return this;
    }
  }

  class FakeTileLayer {
    constructor(public url: string, public options: unknown) {
      leaflet.tileLayers.push(this);
    }
  }

  class FakeIcon {
    constructor(public options: FakeIconOptions) {
      leaflet.icons.push(this);
    }
  }

  class FakeMarker {
    setIcon = vi.fn();

    constructor(
      public location: { lat: number; lng: number },
      public options: { icon: FakeIcon },
    ) {
      leaflet.markers.push(this);
    }

    addTo(layer: FakeLayerGroup) {
      layer.add(this);
      return this;
    }
  }

  class FakeLayerGroup {
    layers: FakeMarker[] = [];
    addTo = vi.fn(() => this);

    add(marker: FakeMarker) {
      this.layers.push(marker);
      return this;
    }

    removeLayer(marker: FakeMarker) {
      this.layers = this.layers.filter((item) => item !== marker);
    }
  }

  return {
    maps: [] as FakeMap[],
    markers: [] as FakeMarker[],
    tileLayers: [] as FakeTileLayer[],
    icons: [] as FakeIcon[],
    layerGroups: [] as FakeLayerGroup[],
    reset() {
      this.maps = [];
      this.markers = [];
      this.tileLayers = [];
      this.icons = [];
      this.layerGroups = [];
    },
    FakeMap,
    FakeTileLayer,
    FakeMarker,
    FakeIcon,
    FakeLayerGroup,
  };
});

vi.mock('leaflet', () => ({
  Map: leaflet.FakeMap,
  TileLayer: leaflet.FakeTileLayer,
  Marker: leaflet.FakeMarker,
  Icon: leaflet.FakeIcon,
  layerGroup: () => {
    const group = new leaflet.FakeLayerGroup();
    leaflet.layerGroups.push(group);
    return group;
  },
}));

describe('Map', () => {
  beforeEach(() => {
    leaflet.reset();
  });

  it('creates a map, a tile layer and a marker for each offer', () => {
    const city = makeCity('Paris');
    const offers = [makeOffer(), makeOffer()];

    render(<Map city={city} offers={offers} selectedOfferId={null} />);

    expect(leaflet.maps).toHaveLength(1);
    expect(leaflet.maps[0].options).toEqual({
      center: { lat: city.location.latitude, lng: city.location.longitude },
      zoom: city.location.zoom,
    });
    expect(leaflet.tileLayers).toHaveLength(1);
    expect(leaflet.layerGroups).toHaveLength(1);
    expect(leaflet.markers).toHaveLength(offers.length);
    offers.forEach((offer, index) => {
      expect(leaflet.markers[index].location).toEqual({
        lat: offer.location.latitude,
        lng: offer.location.longitude,
      });
    });
  });

  it('uses the current icon for the selected offer', () => {
    const offers = [makeOffer({ id: 'first' }), makeOffer({ id: 'second' })];

    render(<Map city={makeCity()} offers={offers} selectedOfferId="second" />);

    const [first, second] = leaflet.markers;
    expect(first.options.icon.options.iconUrl).toBe('/img/pin.svg');
    expect(second.options.icon.options.iconUrl).toBe('/img/pin-active.svg');
  });

  it('updates the marker icon when the selected offer changes', () => {
    const offers = [makeOffer({ id: 'first' }), makeOffer({ id: 'second' })];
    const { rerender } = render(
      <Map city={makeCity()} offers={offers} selectedOfferId="first" />,
    );
    leaflet.markers.forEach((marker) => marker.setIcon.mockClear());

    rerender(<Map city={makeCity()} offers={offers} selectedOfferId="second" />);

    const [first, second] = leaflet.markers;
    expect(first.setIcon).toHaveBeenCalledWith(
      expect.objectContaining({
        options: {
          iconUrl: '/img/pin.svg',
          iconSize: [40, 40],
          iconAnchor: [20, 40],
        },
      }),
    );
    expect(second.setIcon).toHaveBeenCalledWith(
      expect.objectContaining({
        options: {
          iconUrl: '/img/pin-active.svg',
          iconSize: [40, 40],
          iconAnchor: [20, 40],
        },
      }),
    );
  });

  it('moves the map view when the city changes', () => {
    const initialCity = makeCity('Paris');
    const nextCity = makeCity('Amsterdam');
    const { rerender } = render(
      <Map city={initialCity} offers={[]} selectedOfferId={null} />,
    );

    rerender(<Map city={nextCity} offers={[]} selectedOfferId={null} />);

    expect(leaflet.maps[0].setView).toHaveBeenCalledWith(
      [nextCity.location.latitude, nextCity.location.longitude],
      nextCity.location.zoom,
    );
  });

  it('adds and removes markers when the offer list changes', () => {
    const firstOffer = makeOffer({ id: 'first' });
    const secondOffer = makeOffer({ id: 'second' });
    const { rerender } = render(
      <Map city={makeCity()} offers={[firstOffer]} selectedOfferId={null} />,
    );

    rerender(
      <Map city={makeCity()} offers={[firstOffer, secondOffer]} selectedOfferId={null} />,
    );
    expect(leaflet.layerGroups[0].layers).toHaveLength(2);

    rerender(<Map city={makeCity()} offers={[secondOffer]} selectedOfferId={null} />);
    expect(leaflet.layerGroups[0].layers).toHaveLength(1);
    expect(leaflet.layerGroups[0].layers[0].location).toEqual({
      lat: secondOffer.location.latitude,
      lng: secondOffer.location.longitude,
    });
  });

  it('removes the map on unmount', () => {
    const { unmount } = render(
      <Map city={makeCity()} offers={[]} selectedOfferId={null} />,
    );

    unmount();

    expect(leaflet.maps[0].remove).toHaveBeenCalled();
  });
});
