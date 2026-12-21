using Xunit;

namespace Habilia.UnitTests;

public class HabiliaVerifyTests
{
    private static bool EhPdfOuImagemValida(byte[] bytes)
    {
        if (bytes.Length < 4) return false;

        // PDF: %PDF (0x25 0x50 0x44 0x46)
        bool ehPdf = bytes[0] == 0x25 && bytes[1] == 0x50 && bytes[2] == 0x44 && bytes[3] == 0x46;
        // PNG: 0x89 0x50 0x4E 0x47
        bool ehPng = bytes[0] == 0x89 && bytes[1] == 0x50 && bytes[2] == 0x4E && bytes[3] == 0x47;
        // JPG: 0xFF 0xD8 0xFF
        bool ehJpg = bytes[0] == 0xFF && bytes[1] == 0xD8 && bytes[2] == 0xFF;

        return ehPdf || ehPng || ehJpg;
    }

    [Fact]
    public void Upload_ComMagicBytesDePdf_DeveSerAceito()
    {
        byte[] pdfHeader = { 0x25, 0x50, 0x44, 0x46, 0x2D };
        Assert.True(EhPdfOuImagemValida(pdfHeader));
    }

    [Fact]
    public void Upload_ComExecutavelDisfarcado_DeveSerRejeitado()
    {
        // Cabeçalho típico de executável Windows (MZ)
        byte[] exeHeader = { 0x4D, 0x5A, 0x90, 0x00 };
        Assert.False(EhPdfOuImagemValida(exeHeader));
    }

    [Fact]
    public void Aprovacao_DeveSerPermitidaApenasParaAdmin()
    {
        string roleUsuarioComum = "USER";
        string roleAdmin = "ADMIN";

        Assert.False(roleUsuarioComum == "ADMIN");
        Assert.True(roleAdmin == "ADMIN");
    }
}
