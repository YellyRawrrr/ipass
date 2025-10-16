import React from 'react';
import { Document, Page, Text, View, StyleSheet, Image } from '@react-pdf/renderer';
import logo from '../img/ncip-logo.png';

// Create styles
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: '0.5in',
    fontFamily: 'Helvetica',
    width: '100%',
    height: '100%',
  },
  // Header styles
  header: {
    marginBottom: 2,
    alignItems: 'center',
  },
  heading1: {
    fontSize: 10,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  heading2: {
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  logo: {
    width: 40,
    height: 40,
    marginBottom: 2,
    alignSelf: 'center',
  },
  banner: {
    backgroundColor: '#B2A5FF',
    paddingVertical: 5,
    paddingHorizontal: 12,
    marginVertical: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading3: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    textTransform: 'uppercase',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    flexWrap: 'nowrap',
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    width: 90,
  },
  colon: {
    fontSize: 12,
    marginRight: 4,
  },
  valueBold: {
    fontSize: 12,
    fontWeight: 'bold',
    flex: 1,
  },
});

// Reusable Header component
const Header = () => (
  <View>
    <Image src={logo} style={styles.logo} />
    <View style={styles.header}>
      <Text style={styles.heading1}>Republic of the Philippines</Text>
      <Text style={styles.heading1}>Office of the President</Text>
      <Text style={styles.heading2}>National Commission on Indigenous Peoples</Text>
    </View>
  </View>
);

const CertificateOfTravelCompletedPDF = ({ data }) => {
  const liquidation = data;
  
  if (!liquidation) {
    return (
      <Document>
        <Page size="A4" style={styles.page}>
          <Text>No data available</Text>
        </Page>
      </Document>
    );
  }

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <Header />

        {/* Banner */}
        <View style={styles.banner}>
          <Text style={styles.heading3}>Certificate of Travel Completed</Text>
        </View>

        {/* Entity Name and Fund Cluster */}
        <View style={styles.row}>
          <View style={{ flex: 2, marginRight: 20, flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[styles.label, { fontWeight: 'normal' }]}>Entity Name:</Text>
 
            <Text style={styles.valueBold}>National Commission on Indigenous Peoples</Text>
          </View>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}>
            <Text style={[styles.label, { fontWeight: 'normal' }]}>Fund Cluster:</Text>
 
            <Text style={styles.valueBold}>{data?.certificate_of_travel?.fund_cluster || 'N/A'}</Text>
          </View>
        </View>

        {/* Agency Head and Station */}
        <View style={[styles.row, { marginTop: 10, marginBottom: 8 }]}>
          <View style={{ flex: 2, marginRight: 20, flexDirection: 'column', alignItems: 'flex-start' }}>
            <Text style={[styles.valueBold, { marginBottom: 10, fontSize: 12 }]}>{(data?.certificate_of_travel?.agency_head_name || 'N/A').toUpperCase()}</Text>
            <Text style={[styles.label, { fontSize: 11, fontWeight: 'normal' }]}>Agency Head</Text>
          </View>
          <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start' }}>
            <Text style={[styles.valueBold, { marginBottom: 10, fontSize: 12 }]}>{data?.certificate_of_travel?.station_display || 'N/A'}</Text>
            <Text style={[styles.label, { fontSize: 11, fontWeight: 'normal' }]}>Station</Text>
          </View>
        </View>

        {/* Certification Text */}
        <View style={{ marginTop: 10, marginBottom: 8 }}>
          <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4 }}>
            <Text style={{ fontWeight: 'bold' }}>I CERTIFY THAT I</Text> have completed the travel authorized in the itinerary of Travel Order No. <Text style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{data?.travel_order?.travel_order_number || 'N/A'}</Text>
          </Text>
        </View>

        {/* Travel Dates */}
        <View style={{ marginTop: 0, marginBottom: 8 }}>
          <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4 }}>
            with travel <Text style={{ fontWeight: 'normal' }}>date/s</Text> <Text style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{data?.travel_order?.date_travel_from ? new Date(data.travel_order.date_travel_from).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</Text> to <Text style={{ fontWeight: 'bold', textDecoration: 'underline' }}>{data?.travel_order?.date_travel_to ? new Date(data.travel_order.date_travel_to).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}</Text> under conditions indicated below:
          </Text>
        </View>

        {/* Conditions */}
        <View style={{ marginTop: 8, marginBottom: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 }}>
            <Text style={{ fontSize: 12, marginRight: 8 }}>
              {data?.certificate_of_travel?.deviation_types?.includes('strictly_accordance') ? '[X]' : '[ ]'}
            </Text>
            <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, flex: 1 }}>
              Strictly in accordance with the approved itinerary.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 }}>
            <Text style={{ fontSize: 12, marginRight: 8 }}>
              {data?.certificate_of_travel?.deviation_types?.includes('cut_short_excess') ? '[X]' : '[ ]'}
            </Text>
            <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, flex: 1 }}>
              Cut short as explained below. Excess payment in the amount of P{data?.certificate_of_travel?.refund_amount || '____________'}.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 }}>
            <Text style={{ fontSize: 12, marginRight: 8 }}>
              {data?.certificate_of_travel?.deviation_types?.includes('cut_short_refunded') ? '[X]' : '[ ]'}
            </Text>
            <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, flex: 1 }}>
              was refunded under O.R. No. {data?.certificate_of_travel?.or_number || '_____________'} dated {data?.certificate_of_travel?.or_date ? new Date(data.certificate_of_travel.or_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '_____________'}.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 }}>
            <Text style={{ fontSize: 12, marginRight: 8 }}>
              {data?.certificate_of_travel?.deviation_types?.includes('extended') ? '[X]' : '[ ]'}
            </Text>
            <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, flex: 1 }}>
              Extended as explained below.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 }}>
            <Text style={{ fontSize: 12, marginRight: 8 }}>
              {data?.certificate_of_travel?.deviation_types?.includes('extended') ? '[X]' : '[ ]'}
            </Text>
            <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, flex: 1 }}>
              Additional itinerary was submitted.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Text style={{ fontSize: 12, marginRight: 8 }}>
              {data?.certificate_of_travel?.deviation_types?.includes('other_deviation') ? '[X]' : '[ ]'}
            </Text>
            <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, flex: 1 }}>
              Other deviation as explained below.
            </Text>
          </View>
        </View>

        {/* Explanations or Justifications */}
        <View style={{ marginTop: 8, marginBottom: 8 }}>
          <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, marginBottom: 4, fontWeight: 'bold' }}>
            Explanations or justifications:
          </Text>
          <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4 }}>
            {data?.certificate_of_travel?.explanations_justifications || 'No explanations provided.'}
          </Text>
        </View>

        {/* Evidences of Travel */}
        <View style={{ marginTop: 8, marginBottom: 8 }}>
          <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, marginBottom: 4, fontWeight: 'bold' }}>
            Evidences of travel:
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 4 }}>
            <Text style={{ fontSize: 12, marginRight: 8 }}>
              {data?.certificate_of_travel?.evidence_type === 'certificate_of_appearance' ? '[X]' : '[ ]'}
            </Text>
            <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, flex: 1 }}>
              Certificate of appearance
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
            <Text style={{ fontSize: 12, marginRight: 8 }}>
              {data?.certificate_of_travel?.evidence_type === 'others' ? '[X]' : '[ ]'}
            </Text>
            <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, flex: 1 }}>
              Others:
            </Text>
          </View>
        </View>

        {/* Respectfully Submitted */}
        <View style={{ marginTop: 8, marginBottom: 8 }}>
          <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, marginBottom: 4, fontWeight: 'bold' }}>
            Respectfully Submitted:
          </Text>
          <View style={{ flexDirection: 'row', marginLeft: 20 }}>
            {data?.certificate_of_travel?.respectfully_submitted_names?.map((name, index) => (
              <View key={index} style={{ flex: 1, marginRight: 20 }}>
                <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, marginBottom: 3 }}>
                  {name}
                </Text>
                <Text style={{ fontSize: 11, textAlign: 'left', lineHeight: 1.4, fontStyle: 'italic' }}>
                  {data?.certificate_of_travel?.respectfully_submitted_positions?.[index] || 'Position not available'}
                </Text>
              </View>
            )) || (
              <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4 }}>
                No respectfully submitted users
              </Text>
            )}
          </View>
        </View>

        {/* Evidence and Information */}
        <View style={{ marginTop: 8, marginBottom: 8 }}>
          <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4 }}>
            On evidence and information of which I have acknowledged, the travel was actually undertaken.
          </Text>
        </View>

        {/* Approved Section */}
        <View style={{ marginTop: 8, marginBottom: 8 }}>
          <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, marginBottom: 4, fontWeight: 'bold' }}>
            Approved:
          </Text>
          <Text style={{ fontSize: 12, textAlign: 'left', lineHeight: 1.4, marginLeft: 20, marginBottom: 3 }}>
            {(data?.certificate_of_travel?.approved_name || 'N/A').toUpperCase()}
          </Text>
          <Text style={{ fontSize: 11, textAlign: 'left', lineHeight: 1.4, marginLeft: 20, fontStyle: 'italic' }}>
            {data?.certificate_of_travel?.approved_position || 'Position not available'}
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default CertificateOfTravelCompletedPDF;
