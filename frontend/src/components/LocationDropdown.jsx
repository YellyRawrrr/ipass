import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import simpleAxios from '../api/simple-axios';

const LocationDropdown = ({ 
  selectedRegion, 
  selectedProvince, 
  selectedCity, 
  selectedBarangay, 
  onRegionChange, 
  onProvinceChange, 
  onCityChange, 
  onBarangayChange,
  className = ""
}) => {
  const [regions, setRegions] = useState([]);
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [barangays, setBarangays] = useState([]);
  const [loading, setLoading] = useState({
    regions: false,
    provinces: false,
    cities: false,
    barangays: false
  });

  // Fetch regions on component mount
  useEffect(() => {
    fetchRegions();
  }, []);

  // Fetch provinces when region changes
  useEffect(() => {
    if (selectedRegion) {
      fetchProvinces(selectedRegion);
      // Reset dependent selections
      onProvinceChange('');
      onCityChange('');
      onBarangayChange('');
    } else {
      setProvinces([]);
      setCities([]);
      setBarangays([]);
    }
  }, [selectedRegion]);

  // Fetch cities when province changes
  useEffect(() => {
    if (selectedProvince) {
      fetchCities(selectedProvince);
      // Reset dependent selections
      onCityChange('');
      onBarangayChange('');
    } else {
      setCities([]);
      setBarangays([]);
    }
  }, [selectedProvince]);

  // Fetch barangays when city changes
  useEffect(() => {
    if (selectedCity) {
      fetchBarangays(selectedCity);
      // Reset dependent selection
      onBarangayChange('');
    } else {
      setBarangays([]);
    }
  }, [selectedCity]);

  const fetchRegions = useCallback(async () => {
    setLoading(prev => ({ ...prev, regions: true }));
    try {
      const response = await simpleAxios.get('/regions/');
      setRegions(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching regions:', error);
      setRegions([]);
    } finally {
      setLoading(prev => ({ ...prev, regions: false }));
    }
  }, []);

  const fetchProvinces = useCallback(async (regionId) => {
    setLoading(prev => ({ ...prev, provinces: true }));
    try {
      const response = await simpleAxios.get(`/provinces/?region_id=${regionId}`);
      setProvinces(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching provinces:', error);
      setProvinces([]);
    } finally {
      setLoading(prev => ({ ...prev, provinces: false }));
    }
  }, []);

  const fetchCities = useCallback(async (provinceId) => {
    setLoading(prev => ({ ...prev, cities: true }));
    try {
      const response = await simpleAxios.get(`/cities/?province_id=${provinceId}`);
      setCities(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching cities:', error);
      setCities([]);
    } finally {
      setLoading(prev => ({ ...prev, cities: false }));
    }
  }, []);

  const fetchBarangays = useCallback(async (cityId) => {
    setLoading(prev => ({ ...prev, barangays: true }));
    try {
      const response = await simpleAxios.get(`/barangays/?city_id=${cityId}`);
      setBarangays(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching barangays:', error);
      setBarangays([]);
    } finally {
      setLoading(prev => ({ ...prev, barangays: false }));
    }
  }, []);

  const handleRegionChange = useCallback((e) => {
    const regionId = e.target.value;
    onRegionChange(regionId);
  }, [onRegionChange]);

  const handleProvinceChange = useCallback((e) => {
    const provinceId = e.target.value;
    onProvinceChange(provinceId);
  }, [onProvinceChange]);

  const handleCityChange = useCallback((e) => {
    const cityId = e.target.value;
    onCityChange(cityId);
  }, [onCityChange]);

  const handleBarangayChange = useCallback((e) => {
    const barangayId = e.target.value;
    onBarangayChange(barangayId);
  }, [onBarangayChange]);

  return (
    <div className={`grid grid-cols-4 gap-2 ${className}`}>
      {/* Region Dropdown */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Region *
        </label>
        <select
          value={selectedRegion || ''}
          onChange={handleRegionChange}
          disabled={loading.regions}
          className="w-full px-2 py-2 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
          required
        >
          <option value="">Select Region</option>
          {Array.isArray(regions) && regions.map((region) => (
            <option key={region.id} value={region.id}>
              {region.name}
            </option>
          ))}
        </select>
        {loading.regions && (
          <p className="text-xs text-gray-500 mt-1">Loading...</p>
        )}
      </div>

      {/* Province Dropdown */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Province *
        </label>
        <select
          value={selectedProvince || ''}
          onChange={handleProvinceChange}
          disabled={!selectedRegion || loading.provinces}
          className="w-full px-2 py-2 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
          required
        >
          <option value="">Select Province</option>
          {Array.isArray(provinces) && provinces.map((province) => (
            <option key={province.id} value={province.id}>
              {province.name}
            </option>
          ))}
        </select>
        {loading.provinces && (
          <p className="text-xs text-gray-500 mt-1">Loading...</p>
        )}
      </div>

      {/* City Dropdown */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          City/Municipality *
        </label>
        <select
          value={selectedCity || ''}
          onChange={handleCityChange}
          disabled={!selectedProvince || loading.cities}
          className="w-full px-2 py-2 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
          required
        >
          <option value="">Select City/Municipality</option>
          {Array.isArray(cities) && cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name} {city.is_capital && '(Capital)'}
            </option>
          ))}
        </select>
        {loading.cities && (
          <p className="text-xs text-gray-500 mt-1">Loading...</p>
        )}
      </div>

      {/* Barangay Dropdown */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Barangay *
        </label>
        <select
          value={selectedBarangay || ''}
          onChange={handleBarangayChange}
          disabled={!selectedCity || loading.barangays}
          className="w-full px-2 py-2 text-xs border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
          required
        >
          <option value="">Select Barangay</option>
          {Array.isArray(barangays) && barangays.map((barangay) => (
            <option key={barangay.id} value={barangay.id}>
              {barangay.name}
            </option>
          ))}
        </select>
        {loading.barangays && (
          <p className="text-xs text-gray-500 mt-1">Loading...</p>
        )}
      </div>
    </div>
  );
};

export default LocationDropdown;
