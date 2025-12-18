import 'package:flutter/material.dart';
import '../../models/blood_bank.dart';
import 'blood_inventory_sheet.dart';

class BloodBankListScreen extends StatelessWidget {
  const BloodBankListScreen({super.key});

  static final List<BloodBank> bloodBanks = [
    BloodBank(
      name: 'City Blood Bank',
      address: 'Main Road',
      distance: 1.2,
      bloodInventory: {'A+': 10, 'O+': 15},
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Nearby Blood Banks')),
      body: ListView.builder(
        itemCount: bloodBanks.length,
        itemBuilder: (_, index) {
          final bank = bloodBanks[index];
          return ListTile(
            title: Text(bank.name),
            subtitle: Text('${bank.distance} km away'),
            onTap: () => showModalBottomSheet(
              context: context,
              builder: (_) => BloodInventorySheet(bloodBank: bank),
            ),
          );
        },
      ),
    );
  }
}
