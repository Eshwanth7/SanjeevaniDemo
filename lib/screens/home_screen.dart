import 'package:flutter/material.dart';
import 'blood/blood_bank_list_screen.dart';
import 'diagnostics/diagnostic_center_list_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Sanjeevani')),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            ElevatedButton.icon(
              icon: const Icon(Icons.bloodtype, color: Colors.red),
              label: const Text('Find Blood Banks'),
              onPressed: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => const BloodBankListScreen(),
                  ),
                );
              },
            ),
            const SizedBox(height: 20),
            ElevatedButton.icon(
              icon: const Icon(Icons.local_hospital, color: Colors.blue),
              label: const Text('Find Diagnostic Centers'),
              onPressed: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => const DiagnosticCenterListScreen(),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}
